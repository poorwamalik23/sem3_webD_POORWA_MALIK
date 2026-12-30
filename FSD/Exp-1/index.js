// Experiment 1: EventEmitter, DOM-like Event Handling, and Event Loop Visualization
// Import only the built-in Node.js 'events' module
const EventEmitter = require('events');

// ==================================================
// TASK 1: CUSTOM EVENT EMITTER
// ==================================================
console.log('=== TASK 1: CUSTOM EVENT EMITTER ===');

// Create a custom EventEmitter instance
const myEmitter = new EventEmitter();

// Register listener for the 'greet' event
myEmitter.on('greet', (name) => {
  console.log(`[greet] Hello, ${name}! Welcome to Node.js EventEmitter.`);
});

// Register listener for the 'exit' event
myEmitter.on('exit', (reason) => {
  console.log(`[exit] Exiting program. Reason: ${reason}`);
});

// Trigger both events using .emit()
myEmitter.emit('greet', 'Student');
myEmitter.emit('exit', 'Task 1 completed.');

// ==================================================
// TASK 2: DOM-LIKE EVENT HANDLING
// ==================================================
console.log('\n=== TASK 2: DOM-LIKE EVENT HANDLING ===');
console.log('Note: This is a simulation using EventEmitter, not a real browser DOM.');

// Create a simulated button using EventEmitter
const button = new EventEmitter();
button.label = 'Submit';

// Register browser-style event listeners
button.on('mouseover', () => {
  console.log(`[mouseover] Cursor moved over the "${button.label}" button.`);
});

button.on('click', () => {
  console.log(`[click] The "${button.label}" button was clicked!`);
});

button.on('mouseout', () => {
  console.log(`[mouseout] Cursor moved away from the "${button.label}" button.`);
});

// Programmatically trigger all three simulated events
button.emit('mouseover');
button.emit('click');
button.emit('mouseout');

// ==================================================
// TASK 3: EVENT LOOP VISUALIZATION
// ==================================================
console.log('\n=== TASK 3: EVENT LOOP VISUALIZATION ===');

// Synchronous statement runs first on the call stack
console.log('[SYNC 1] Start of Event Loop demonstration');

// setTimeout() is scheduled in the timers phase
setTimeout(() => {
  console.log('[TIMEOUT] setTimeout(..., 0) callback executed (timers phase)');
}, 0);

// setImmediate() is scheduled in the check phase
setImmediate(() => {
  console.log('[IMMEDIATE] setImmediate() callback executed (check phase)');
});

// process.nextTick() runs right after synchronous code, before event loop phases
process.nextTick(() => {
  console.log('[NEXT TICK] process.nextTick() callback executed (before event loop phases)');
});

// Synchronous statement runs before any queued callbacks
console.log('[SYNC 2] End of synchronous code');
console.log('[NOTE] Top-level setTimeout(0) vs setImmediate() order is not universally fixed.');
