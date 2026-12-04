function deepClone(target, hash = new WeakMap()) {
  if (target === null || typeof target !== 'object') {
    return target;
  }

  if (hash.has(target)) {
    return hash.get(target);
  }

  if (target instanceof Date) {
    const copy = new Date(target.getTime());
    hash.set(target, copy);
    return copy;
  }

  if (target instanceof RegExp) {
    const copy = new RegExp(target.source, target.flags);
    copy.lastIndex = target.lastIndex;
    hash.set(target, copy);
    return copy;
  }

  if (target instanceof Map) {
    const copy = new Map();
    hash.set(target, copy);
    target.forEach((value, key) => {
      copy.set(deepClone(key, hash), deepClone(value, hash));
    });
    return copy;
  }

  if (target instanceof Set) {
    const copy = new Set();
    hash.set(target, copy);
    target.forEach((value) => {
      copy.add(deepClone(value, hash));
    });
    return copy;
  }

  if (target instanceof ArrayBuffer) {
    const copy = target.slice(0);
    hash.set(target, copy);
    return copy;
  }

  if (ArrayBuffer.isView(target)) {
    const copy = new target.constructor(
      deepClone(target.buffer, hash),
      target.byteOffset,
      target.length
    );
    hash.set(target, copy);
    return copy;
  }

  const copy = Array.isArray(target)
    ? []
    : Object.create(Object.getPrototypeOf(target));

  hash.set(target, copy);

  const allKeys = Reflect.ownKeys(target);

  for (const key of allKeys) {
    const descriptor = Object.getOwnPropertyDescriptor(target, key);

    if (descriptor) {
      if ('value' in descriptor) {
        descriptor.value = deepClone(descriptor.value, hash);
      }
      Object.defineProperty(copy, key, descriptor);
    }
  }

  return copy;
}

const sym = Symbol('secret');
function ProtoClass(name) {
  this.name = name;
}
ProtoClass.prototype.sayHi = function () {
  return `Hi, ${this.name}`;
};

const original = new ProtoClass('Test');
original.date = new Date('2026-01-01');
original.nested = { arr: [1, { a: 2 }] };
original.map = new Map([['key', { val: 42 }]]);
original.set = new Set([1, 2, { b: 3 }]);
original[sym] = 'symbolValue';
original.fn = () => 'hello';
original.self = original;

const cloned = deepClone(original);

console.log(cloned !== original);
console.log(cloned instanceof ProtoClass);
console.log(cloned.sayHi());
console.log(cloned.self === cloned);
console.log(cloned[sym]);
console.log(cloned.fn());

module.exports = { deepClone };
