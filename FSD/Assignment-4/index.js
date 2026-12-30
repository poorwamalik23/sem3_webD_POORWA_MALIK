const express = require('express');
const { buildSchema } = require('graphql');
const { graphqlHTTP } = require('express-graphql');

const app = express();
const PORT = 3000;

// In-memory data stores
const trains = [
  { id: 'T1', trainNumber: '12952', name: 'Mumbai Rajdhani Express', source: 'Delhi', destination: 'Mumbai', availableSeats: 2 },
  { id: 'T2', trainNumber: '12002', name: 'Bhopal Shatabdi Express', source: 'Delhi', destination: 'Bhopal', availableSeats: 3 },
  { id: 'T3', trainNumber: '12260', name: 'Sealdah Duronto Express', source: 'Delhi', destination: 'Kolkata', availableSeats: 5 },
  { id: 'T4', trainNumber: '12954', name: 'August Kranti Express', source: 'Delhi', destination: 'Mumbai', availableSeats: 0 },
];

const passengers = [
  { id: 'P1', name: 'Aarav Sharma', age: 24 },
  { id: 'P2', name: 'Priya Patel', age: 29 },
];

const bookings = [
  { pnr: 'PNR1001', trainId: 'T1', passengerId: 'P1', seatClass: 'AC_2', status: 'CONFIRMED' },
];

// Track generated PNRs to guarantee uniqueness
const usedPnrs = new Set(bookings.map((b) => b.pnr));
let nextPassengerId = passengers.length + 1;
let pnrSequence = 1002;

// GraphQL schema using buildSchema()
const schema = buildSchema(`
  enum SeatClass {
    SLEEPER
    AC_3
    AC_2
  }

  enum BookingStatus {
    CONFIRMED
    CANCELLED
  }

  type Train {
    id: ID!
    trainNumber: String!
    name: String!
    source: String!
    destination: String!
    availableSeats: Int!
  }

  type Passenger {
    id: ID!
    name: String!
    age: Int!
    bookings: [Booking!]!
  }

  type Booking {
    pnr: ID!
    train: Train!
    passenger: Passenger!
    seatClass: SeatClass!
    status: BookingStatus!
  }

  input BookingInput {
    trainId: ID!
    passengerId: ID
    passengerName: String
    passengerAge: Int
    seatClass: SeatClass!
  }

  type Query {
    searchTrains(source: String!, destination: String!): [Train!]!
    bookingByPNR(pnr: String!): Booking
  }

  type Mutation {
    bookTicket(input: BookingInput!): Booking!
    cancelTicket(pnr: String!): Booking!
  }
`);

// Generate a guaranteed unique PNR
function generateUniquePNR() {
  let candidate;
  do {
    candidate = `PNR${pnrSequence++}`;
  } while (usedPnrs.has(candidate));
  usedPnrs.add(candidate);
  return candidate;
}

// Wrap a passenger record with nested bookings resolution
function resolvePassenger(passenger) {
  return {
    id: passenger.id,
    name: passenger.name,
    age: passenger.age,
    bookings: () =>
      bookings
        .filter((b) => b.passengerId === passenger.id)
        .map((b) => resolveBooking(b)),
  };
}

// Wrap a booking record with nested train and passenger resolution
function resolveBooking(booking) {
  return {
    pnr: booking.pnr,
    seatClass: booking.seatClass,
    status: booking.status,
    train: () => trains.find((t) => t.id === booking.trainId),
    passenger: () => {
      const passenger = passengers.find((p) => p.id === booking.passengerId);
      return resolvePassenger(passenger);
    },
  };
}

// Root resolvers for queries and mutations
const root = {
  // Search trains by source and destination (case-insensitive)
  searchTrains: ({ source, destination }) => {
    const src = source.trim().toLowerCase();
    const dst = destination.trim().toLowerCase();
    return trains.filter(
      (t) => t.source.toLowerCase() === src && t.destination.toLowerCase() === dst
    );
  },

  // Find a booking by PNR with nested train and passenger data
  bookingByPNR: ({ pnr }) => {
    const normalizedPnr = pnr.trim().toUpperCase();
    const booking = bookings.find((b) => b.pnr.toUpperCase() === normalizedPnr);
    if (!booking) {
      throw new Error(`No booking found with PNR "${pnr}".`);
    }
    return resolveBooking(booking);
  },

  // Book a ticket, validate seat availability, decrement seats, return nested booking
  bookTicket: ({ input }) => {
    const { trainId, passengerId, passengerName, passengerAge, seatClass } = input;

    // 1. Validate train exists
    const train = trains.find((t) => t.id === trainId);
    if (!train) {
      throw new Error(`Train with ID "${trainId}" not found.`);
    }

    // 2. Check seat availability
    if (train.availableSeats <= 0) {
      throw new Error(
        `No seats available on ${train.name} (${train.trainNumber}). Booking rejected.`
      );
    }

    // 3. Resolve existing passenger or validate and create a new passenger
    let passenger;
    if (passengerId) {
      passenger = passengers.find((p) => p.id === passengerId);
      if (!passenger) {
        throw new Error(`Passenger with ID "${passengerId}" not found.`);
      }
    } else {
      if (typeof passengerName !== 'string' || !passengerName.trim()) {
        throw new Error('Provide either an existing passengerId or a valid passengerName.');
      }
      if (!Number.isInteger(passengerAge) || passengerAge <= 0) {
        throw new Error('passengerAge must be a positive integer when creating a new passenger.');
      }

      passenger = {
        id: `P${nextPassengerId++}`,
        name: passengerName.trim(),
        age: passengerAge,
      };
      passengers.push(passenger);
    }

    // 4. Create booking with unique PNR and decrease available seats by 1
    const booking = {
      pnr: generateUniquePNR(),
      trainId: train.id,
      passengerId: passenger.id,
      seatClass,
      status: 'CONFIRMED',
    };

    train.availableSeats -= 1;
    bookings.push(booking);

    return resolveBooking(booking);
  },

  // Cancel an existing booking and restore available seat count
  cancelTicket: ({ pnr }) => {
    const normalizedPnr = pnr.trim().toUpperCase();
    const booking = bookings.find((b) => b.pnr.toUpperCase() === normalizedPnr);

    if (!booking) {
      throw new Error(`No booking found with PNR "${pnr}".`);
    }
    if (booking.status === 'CANCELLED') {
      throw new Error(`Booking "${booking.pnr}" is already cancelled.`);
    }

    const train = trains.find((t) => t.id === booking.trainId);
    booking.status = 'CANCELLED';
    if (train) {
      train.availableSeats += 1;
    }

    return resolveBooking(booking);
  },
};

// Configure GraphQL endpoint with GraphiQL enabled
app.use(
  '/graphql',
  graphqlHTTP({
    schema,
    rootValue: root,
    graphiql: true,
  })
);

// General Express error handler
app.use((err, req, res, next) => {
  console.error('Express error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

// Start the server on port 3000
const server = app.listen(PORT, () => {
  console.log(`Railway Ticket Booking GraphQL API running at http://localhost:${PORT}/graphql`);
  console.log('Open that URL in your browser to use GraphiQL.');
});

server.on('error', (err) => {
  console.error('Server error:', err.message);
});
