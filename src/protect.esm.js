/*! ProtectJS v3.1.0 | (c) Earl Alexander | MIT License */

// src/shared.js
var VERSION = "3.1.0";
var RESERVED_INTERFACE_KEYS = /* @__PURE__ */ new Set([
  "__before",
  "__after",
  "__return",
  "__params",
  "__allowExtraArgs",
  "__boundary",
  "__fallback"
]);
var OBJECT_PROTO_KEYS = new Set(Object.getOwnPropertyNames(Object.prototype));
var INSPECT_SYMBOL = Symbol.for("nodejs.util.inspect.custom");
var RAW_TARGET_SYMBOL = Symbol.for("protectjs.rawTarget");
var PROTECT_WRAPPER_SYMBOL = Symbol.for("protectjs.wrapperClass");
var PROTECTED_VAULT = /* @__PURE__ */ new WeakMap();
var GLOBAL_CONFIG = {
  mode: "strict",
  onViolation: "throw"
};
function isProtectedKey(prop) {
  return typeof prop === "string" && prop.charCodeAt(0) === 95 && prop.charCodeAt(1) === 95;
}
function isPlainObject(value) {
  if (typeof value !== "object" || value === null) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === null || proto === Object.prototype || Object.getPrototypeOf(proto) === null && Object.prototype.toString.call(value) === "[object Object]";
}
function isPromiseLike(value) {
  return value instanceof Promise || typeof value === "object" && value !== null && typeof value.then === "function";
}
function isAsyncFunction(fn) {
  return typeof fn === "function" && fn.constructor?.name === "AsyncFunction";
}
function configureProtect(options = {}) {
  if (!isPlainObject(options)) {
    throw new TypeError("[ProtectJS] configureProtect(options) expects a plain object.");
  }
  if (options.mode !== void 0) {
    if (!["strict", "fast", "boundary", "off"].includes(options.mode)) {
      throw new TypeError(
        `[ProtectJS] Invalid mode "${String(options.mode)}". Expected "strict", "fast", "boundary", or "off".`
      );
    }
    GLOBAL_CONFIG.mode = options.mode;
  }
  if (options.onViolation !== void 0) {
    if (typeof options.onViolation !== "function" && !["throw", "warn", "silent"].includes(options.onViolation)) {
      throw new TypeError(
        '[ProtectJS] Invalid onViolation policy. Expected "throw", "warn", "silent", or a callback function.'
      );
    }
    GLOBAL_CONFIG.onViolation = options.onViolation;
  }
  return Object.freeze({ ...GLOBAL_CONFIG });
}
function getProtectConfig() {
  return Object.freeze({ ...GLOBAL_CONFIG });
}
function describeValueType(value) {
  if (value === null) return "null";
  if (value === void 0) return "undefined";
  if (typeof value === "number" && value !== value) return "NaN";
  if (Array.isArray(value)) return "Array";
  if (value instanceof Date) return value.getTime() !== value.getTime() ? "Invalid Date" : "Date";
  if (value instanceof RegExp) return "RegExp";
  if (value instanceof Map) return "Map";
  if (value instanceof Set) return "Set";
  if (isPromiseLike(value)) return "Promise";
  if (typeof value === "object") {
    const ctorName = value.constructor?.name;
    return ctorName && ctorName !== "Object" ? ctorName : "object";
  }
  return typeof value;
}
function resolveFallback(fallback, error, context) {
  return typeof fallback === "function" ? fallback(error, context) : fallback;
}
function handleViolation(error, policy, context) {
  const effective = policy || GLOBAL_CONFIG.onViolation;
  if (effective === "throw") {
    throw error;
  }
  if (effective === "warn") {
    if (typeof console !== "undefined" && typeof console.warn === "function") {
      console.warn(error.message, context || "");
    }
    return { handled: true, fallback: resolveFallback(context?.fallback, error, context) };
  }
  if (effective === "silent") {
    return { handled: true, fallback: resolveFallback(context?.fallback, error, context) };
  }
  if (typeof effective === "function") {
    const customFallback = effective(error, context);
    return {
      handled: true,
      fallback: customFallback !== void 0 ? customFallback : resolveFallback(context?.fallback, error, context)
    };
  }
  throw error;
}
function toPlain(instance) {
  if (instance === null || typeof instance !== "object") return instance;
  const raw = instance[RAW_TARGET_SYMBOL] || instance;
  const out = {};
  const keys = Object.keys(raw);
  for (let i = 0, n = keys.length; i < n; i++) {
    const k = keys[i];
    if (!isProtectedKey(k)) {
      const val = raw[k];
      if (typeof val !== "function") {
        out[k] = val;
      }
    }
  }
  return out;
}

// src/basic-validators.js
var SCHEMA_KIND = Symbol.for("protectjs.schemaKind");
function isCombinator(value) {
  return typeof value === "object" && value !== null && typeof value[SCHEMA_KIND] === "string";
}
function splitTopLevelUnion(str) {
  let angle = 0;
  let paren = 0;
  let parts = null;
  let start = 0;
  for (let i = 0, n = str.length; i < n; i++) {
    const ch = str.charCodeAt(i);
    if (ch === 60) angle++;
    else if (ch === 62) {
      if (angle > 0) angle--;
    } else if (ch === 40) paren++;
    else if (ch === 41) {
      if (paren > 0) paren--;
    } else if (ch === 124 && angle === 0 && paren === 0) {
      if (!parts) parts = [];
      parts.push(str.slice(start, i).trim());
      start = i + 1;
    }
  }
  if (!parts) return null;
  parts.push(str.slice(start).trim());
  return parts;
}
function unwrapOuterParens(str) {
  if (str.length < 2 || str.charCodeAt(0) !== 40 || str.charCodeAt(str.length - 1) !== 41) {
    return null;
  }
  let depth = 0;
  for (let i = 0, n = str.length; i < n; i++) {
    const ch = str.charCodeAt(i);
    if (ch === 40) depth++;
    else if (ch === 41) {
      depth--;
      if (depth === 0 && i < n - 1) return null;
    }
  }
  return depth === 0 ? str.slice(1, -1).trim() : null;
}
function parsePromiseInnerDescriptor(descriptor) {
  if (typeof descriptor === "string") {
    const trimmed = descriptor.trim();
    if (trimmed.length > 9 && (trimmed.startsWith("Promise<") || trimmed.startsWith("promise<")) && trimmed.endsWith(">") && splitTopLevelUnion(trimmed) === null) {
      let depth = 0;
      for (let i = 7, n = trimmed.length; i < n; i++) {
        const ch = trimmed.charCodeAt(i);
        if (ch === 60) depth++;
        else if (ch === 62) {
          depth--;
          if (depth === 0 && i < n - 1) return null;
        }
      }
      if (depth === 0) return trimmed.slice(8, -1).trim();
    }
    return null;
  }
  if (isPlainObject(descriptor) && !isCombinator(descriptor)) {
    if ("promise" in descriptor) return descriptor.promise;
    if ("resolves" in descriptor) return descriptor.resolves;
  }
  return null;
}
function formatDescriptor(descriptor) {
  if (typeof descriptor === "string") return descriptor;
  if (typeof descriptor === "function") return descriptor.name || "Function";
  if (Array.isArray(descriptor)) return descriptor.map(formatDescriptor).join(" | ");
  if (isCombinator(descriptor)) {
    if (descriptor.label) return descriptor.label;
    const kind = descriptor[SCHEMA_KIND];
    if (kind === "literal") return JSON.stringify(descriptor.value);
    if (kind === "oneOf") return descriptor.values.map((v) => JSON.stringify(v)).join(" | ");
    if (kind === "arrayOf") return `Array<${formatDescriptor(descriptor.item)}>`;
    if (kind === "optional") return `${formatDescriptor(descriptor.inner)}?`;
    if (kind === "nullable") return `${formatDescriptor(descriptor.inner)} | null`;
    if (kind === "discriminatedUnion") return `DiscriminatedUnion<${descriptor.tagKey}>`;
    if (kind === "lazy") return "LazySchema";
    if (kind === "refine") return descriptor.label || formatDescriptor(descriptor.base);
  }
  if (isPlainObject(descriptor)) {
    if ("promise" in descriptor) return `Promise<${formatDescriptor(descriptor.promise)}>`;
    if ("resolves" in descriptor) return `Promise<${formatDescriptor(descriptor.resolves)}>`;
    if (typeof descriptor.test === "function") return descriptor.label || "CustomPredicate";
    return "object";
  }
  return String(descriptor);
}
var BUILTIN_PREDICATES = /* @__PURE__ */ new Map([
  ["any", () => true],
  ["*", () => true],
  ["undefined", (v) => v === void 0],
  ["null", (v) => v === null],
  ["boolean", (v) => typeof v === "boolean"],
  ["number", (v) => typeof v === "number" && v === v],
  ["string", (v) => typeof v === "string"],
  ["bigint", (v) => typeof v === "bigint"],
  ["symbol", (v) => typeof v === "symbol"],
  ["object", (v) => typeof v === "object" && v !== null],
  ["function", (v) => typeof v === "function"],
  ["array", (v) => Array.isArray(v)],
  ["Array", (v) => Array.isArray(v)],
  ["date", (v) => v instanceof Date && v.getTime() === v.getTime()],
  ["Date", (v) => v instanceof Date && v.getTime() === v.getTime()],
  ["regexp", (v) => v instanceof RegExp],
  ["RegExp", (v) => v instanceof RegExp],
  ["map", (v) => v instanceof Map],
  ["Map", (v) => v instanceof Map],
  ["set", (v) => v instanceof Set],
  ["Set", (v) => v instanceof Set],
  ["promise", (v) => isPromiseLike(v)],
  ["Promise", (v) => isPromiseLike(v)],
  ["error", (v) => v instanceof Error],
  ["Error", (v) => v instanceof Error]
]);
var COMPILED_STRING_CACHE = /* @__PURE__ */ new Map();
function compileBasicValidator(descriptor) {
  if (typeof descriptor === "string") {
    const cached = COMPILED_STRING_CACHE.get(descriptor);
    if (cached) return cached;
    const trimmed = descriptor.trim();
    let fn;
    const direct = BUILTIN_PREDICATES.get(trimmed);
    if (direct) {
      fn = direct;
    } else {
      const unionParts = splitTopLevelUnion(trimmed);
      if (unionParts !== null) {
        const checks = unionParts.map(compileBasicValidator);
        const len = checks.length;
        if (len === 2) {
          const [c0, c1] = checks;
          fn = (v) => c0(v) || c1(v);
        } else if (len === 3) {
          const [c0, c1, c2] = checks;
          fn = (v) => c0(v) || c1(v) || c2(v);
        } else {
          fn = (v) => {
            for (let i = 0; i < len; i++) {
              if (checks[i](v)) return true;
            }
            return false;
          };
        }
      } else {
        const unwrapped = unwrapOuterParens(trimmed);
        if (unwrapped !== null) {
          fn = compileBasicValidator(unwrapped);
        } else if (trimmed.endsWith("?") && trimmed.length > 1) {
          const inner = compileBasicValidator(trimmed.slice(0, -1).trim());
          fn = (v) => v === void 0 || inner(v);
        } else if (trimmed.endsWith("[]") && trimmed.length > 2) {
          const elem = compileBasicValidator(trimmed.slice(0, -2).trim());
          fn = (v) => {
            if (!Array.isArray(v)) return false;
            for (let i = 0, n = v.length; i < n; i++) {
              if (!elem(v[i])) return false;
            }
            return true;
          };
        } else if (parsePromiseInnerDescriptor(trimmed) !== null) {
          fn = isPromiseLike;
        } else {
          fn = () => false;
        }
      }
    }
    if (COMPILED_STRING_CACHE.size < 512) {
      COMPILED_STRING_CACHE.set(descriptor, fn);
    }
    return fn;
  }
  if (typeof descriptor === "function") {
    if (descriptor === Array) return Array.isArray;
    if (descriptor === Date) return (v) => v instanceof Date && v.getTime() === v.getTime();
    if (descriptor === RegExp) return (v) => v instanceof RegExp;
    if (descriptor === Map) return (v) => v instanceof Map;
    if (descriptor === Set) return (v) => v instanceof Set;
    if (descriptor === Promise) return isPromiseLike;
    if (descriptor === String) return (v) => typeof v === "string" || v instanceof String;
    if (descriptor === Number) {
      return (v) => typeof v === "number" && v === v || v instanceof Number && v.valueOf() === v.valueOf();
    }
    if (descriptor === Boolean) return (v) => typeof v === "boolean" || v instanceof Boolean;
    if (descriptor === BigInt) return (v) => typeof v === "bigint";
    if (descriptor === Symbol) return (v) => typeof v === "symbol";
    if (descriptor === Function) return (v) => typeof v === "function";
    if (descriptor === Object) return (v) => typeof v === "object" && v !== null;
    return (v) => v instanceof descriptor;
  }
  if (Array.isArray(descriptor)) {
    const checks = descriptor.map(compileBasicValidator);
    const len = checks.length;
    if (len === 2) {
      const [c0, c1] = checks;
      return (v) => c0(v) || c1(v);
    }
    return (v) => {
      for (let i = 0; i < len; i++) {
        if (checks[i](v)) return true;
      }
      return false;
    };
  }
  if (isPlainObject(descriptor)) {
    if ("promise" in descriptor || "resolves" in descriptor) return isPromiseLike;
    if (typeof descriptor.test === "function") {
      const predicate = descriptor.test;
      return (v) => Boolean(predicate(v));
    }
  }
  return null;
}

// src/validators.js
function defineContract(schema) {
  return schema;
}
function literal(value) {
  return Object.freeze({
    [SCHEMA_KIND]: "literal",
    value,
    label: JSON.stringify(value)
  });
}
function oneOf(values) {
  if (!Array.isArray(values) || values.length === 0) {
    throw new TypeError("[ProtectJS] oneOf(values) requires a non-empty array of allowed values.");
  }
  const frozenValues = Object.freeze([...values]);
  return Object.freeze({
    [SCHEMA_KIND]: "oneOf",
    values: frozenValues,
    valueSet: new Set(frozenValues),
    label: frozenValues.map((v) => JSON.stringify(v)).join(" | ")
  });
}
function arrayOf(itemSchema) {
  return Object.freeze({
    [SCHEMA_KIND]: "arrayOf",
    item: itemSchema,
    label: `Array<${formatDescriptor(itemSchema)}>`
  });
}
function optional(innerSchema) {
  return Object.freeze({
    [SCHEMA_KIND]: "optional",
    inner: innerSchema,
    label: `${formatDescriptor(innerSchema)}?`
  });
}
function nullable(innerSchema) {
  return Object.freeze({
    [SCHEMA_KIND]: "nullable",
    inner: innerSchema,
    label: `${formatDescriptor(innerSchema)} | null`
  });
}
function discriminatedUnion(tagKey, variants) {
  if (typeof tagKey !== "string" || !tagKey) {
    throw new TypeError("[ProtectJS] discriminatedUnion(tagKey, variants) requires a non-empty tagKey string.");
  }
  if (!isPlainObject(variants) || Object.keys(variants).length === 0) {
    throw new TypeError("[ProtectJS] discriminatedUnion(tagKey, variants) requires a non-empty variants map.");
  }
  const variantKeys = Object.keys(variants);
  return Object.freeze({
    [SCHEMA_KIND]: "discriminatedUnion",
    tagKey,
    variants: Object.freeze({ ...variants }),
    label: `DiscriminatedUnion<${tagKey}: ${variantKeys.join(" | ")}>`
  });
}
function lazy(factory) {
  if (typeof factory !== "function") {
    throw new TypeError("[ProtectJS] lazy(factory) requires a schema factory function.");
  }
  return Object.freeze({
    [SCHEMA_KIND]: "lazy",
    factory,
    label: "LazySchema"
  });
}
function refine(baseSchema, predicate, label) {
  if (typeof predicate !== "function") {
    throw new TypeError("[ProtectJS] refine(baseSchema, predicate, label) requires a predicate function.");
  }
  return Object.freeze({
    [SCHEMA_KIND]: "refine",
    base: baseSchema,
    predicate,
    label: label || `${formatDescriptor(baseSchema)} (refined)`
  });
}
function pattern(regex, label) {
  if (!(regex instanceof RegExp)) {
    throw new TypeError("[ProtectJS] pattern(regex) requires a RegExp instance.");
  }
  return refine("string", (v) => regex.test(v), label || `string matching ${regex}`);
}
function range(min, max, label) {
  return refine(
    "number",
    (v) => (min === void 0 || v >= min) && (max === void 0 || v <= max),
    label || `number[${min ?? "-Inf"}..${max ?? "+Inf"}]`
  );
}
function minLength(min, label) {
  return refine(
    "string|array",
    (v) => v.length >= min,
    label || `length >= ${min}`
  );
}
function maxLength(max, label) {
  return refine(
    "string|array",
    (v) => v.length <= max,
    label || `length <= ${max}`
  );
}
var SIMPLE_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function email(label = "email") {
  return refine("string", (v) => SIMPLE_EMAIL_RE.test(v), label);
}
function isValidTypeDescriptor(descriptor) {
  if (typeof descriptor === "function") return true;
  if (Array.isArray(descriptor)) {
    return descriptor.length > 0 && descriptor.every(isValidTypeDescriptor);
  }
  if (isCombinator(descriptor)) {
    const kind = descriptor[SCHEMA_KIND];
    if (kind === "literal" || kind === "oneOf" || kind === "lazy") return true;
    if (kind === "arrayOf") return isValidSchemaNode(descriptor.item);
    if (kind === "optional" || kind === "nullable") return isValidSchemaNode(descriptor.inner);
    if (kind === "refine") return isValidSchemaNode(descriptor.base);
    if (kind === "discriminatedUnion") {
      return Object.values(descriptor.variants).every(isValidSchemaNode);
    }
    return false;
  }
  if (isPlainObject(descriptor)) {
    if ("promise" in descriptor) return isValidTypeDescriptor(descriptor.promise);
    if ("resolves" in descriptor) return isValidTypeDescriptor(descriptor.resolves);
    if (typeof descriptor.test === "function") return true;
    return false;
  }
  if (typeof descriptor !== "string") return false;
  const trimmed = descriptor.trim();
  if (!trimmed) return false;
  const unionParts = splitTopLevelUnion(trimmed);
  if (unionParts !== null) {
    return unionParts.length > 0 && unionParts.every(isValidTypeDescriptor);
  }
  const unwrapped = unwrapOuterParens(trimmed);
  if (unwrapped !== null) {
    return isValidTypeDescriptor(unwrapped);
  }
  if (trimmed.endsWith("?") && trimmed.length > 1) {
    return isValidTypeDescriptor(trimmed.slice(0, -1).trim());
  }
  if (trimmed.endsWith("[]") && trimmed.length > 2) {
    return isValidTypeDescriptor(trimmed.slice(0, -2).trim());
  }
  const promiseInner = parsePromiseInnerDescriptor(trimmed);
  if (promiseInner !== null) return isValidTypeDescriptor(promiseInner);
  return BUILTIN_PREDICATES.has(trimmed);
}
function isValidSchemaNode(node) {
  if (isValidTypeDescriptor(node)) return true;
  if (isPlainObject(node)) {
    return Object.values(node).every(isValidSchemaNode);
  }
  return false;
}
function compileValidator(descriptor) {
  if (isCombinator(descriptor)) {
    const compiled = compileSchema(descriptor);
    return (v) => compiled(v).ok;
  }
  if (Array.isArray(descriptor)) {
    const checks = descriptor.map(compileValidator);
    const len = checks.length;
    if (len === 2) {
      const [c0, c1] = checks;
      return (v) => c0(v) || c1(v);
    }
    return (v) => {
      for (let i = 0; i < len; i++) {
        if (checks[i](v)) return true;
      }
      return false;
    };
  }
  const basic = compileBasicValidator(descriptor);
  if (basic !== null) return basic;
  if (isPlainObject(descriptor)) {
    const compiled = compileSchema(descriptor);
    return (v) => compiled(v).ok;
  }
  return () => false;
}
function failIssue(schemaName, path, expected, value, customMessage) {
  const received = describeValueType(value);
  const message = customMessage || (path ? `[ProtectJS] ${schemaName}: field "${path}" must be "${expected}", received "${received}".` : `[ProtectJS] ${schemaName}: expected "${expected}", received "${received}".`);
  return {
    ok: false,
    error: new TypeError(message),
    issues: [{ path, expected, received, message }]
  };
}
function compileSchema(schema, schemaName = "BoundarySchema") {
  if (isCombinator(schema)) {
    const kind = schema[SCHEMA_KIND];
    if (kind === "literal") {
      const expectedVal = schema.value;
      const expectedLabel = schema.label;
      return function validateLiteral(value) {
        if (Object.is(value, expectedVal)) return { ok: true, data: value };
        return failIssue(schemaName, "", expectedLabel, value);
      };
    }
    if (kind === "oneOf") {
      const set = schema.valueSet;
      const expectedLabel = schema.label;
      return function validateOneOf(value) {
        if (set.has(value)) return { ok: true, data: value };
        return failIssue(schemaName, "", expectedLabel, value);
      };
    }
    if (kind === "optional") {
      const inner = compileSchema(schema.inner, schemaName);
      return function validateOptional(value) {
        if (value === void 0) return { ok: true, data: void 0 };
        return inner(value);
      };
    }
    if (kind === "nullable") {
      const inner = compileSchema(schema.inner, schemaName);
      return function validateNullable(value) {
        if (value === null) return { ok: true, data: null };
        return inner(value);
      };
    }
    if (kind === "arrayOf") {
      const itemValidator = compileSchema(schema.item, `${schemaName}[]`);
      const expectedLabel = schema.label;
      return function validateArrayOf(value) {
        if (!Array.isArray(value)) {
          return failIssue(schemaName, "", expectedLabel, value);
        }
        let issues = null;
        for (let i = 0, n = value.length; i < n; i++) {
          const res = itemValidator(value[i]);
          if (!res.ok) {
            if (!issues) issues = [];
            for (let j = 0; j < res.issues.length; j++) {
              const sub = res.issues[j];
              issues.push({
                ...sub,
                path: sub.path ? `[${i}].${sub.path}` : `[${i}]`
              });
            }
          }
        }
        if (issues) {
          return { ok: false, error: new TypeError(issues[0].message), issues };
        }
        return { ok: true, data: value };
      };
    }
    if (kind === "discriminatedUnion") {
      const tagKey = schema.tagKey;
      const variantMap = /* @__PURE__ */ new Map();
      const variantNames = Object.keys(schema.variants);
      for (let i = 0; i < variantNames.length; i++) {
        const tag = variantNames[i];
        variantMap.set(tag, compileSchema(schema.variants[tag], `${schemaName}<${tag}>`));
      }
      const allowedStr = variantNames.map((v) => JSON.stringify(v)).join(" | ");
      return function validateDiscriminatedUnion(input) {
        if (typeof input !== "object" || input === null || Array.isArray(input)) {
          return failIssue(schemaName, "", schema.label, input);
        }
        const tag = input[tagKey];
        const branch = variantMap.get(tag);
        if (!branch) {
          return failIssue(
            schemaName,
            tagKey,
            allowedStr,
            tag,
            `[ProtectJS] ${schemaName}: invalid discriminator "${tagKey}" (expected ${allowedStr}, received "${describeValueType(tag)}").`
          );
        }
        return branch(input);
      };
    }
    if (kind === "lazy") {
      let resolved = null;
      return function validateLazy(value) {
        if (resolved === null) {
          resolved = compileSchema(schema.factory(), schemaName);
        }
        return resolved(value);
      };
    }
    if (kind === "refine") {
      const baseValidator = compileSchema(schema.base, schemaName);
      const pred = schema.predicate;
      const label = schema.label;
      return function validateRefine(value) {
        const res = baseValidator(value);
        if (!res.ok) return res;
        if (!pred(value)) {
          return failIssue(
            schemaName,
            "",
            label,
            value,
            `[ProtectJS] ${schemaName}: value failed refinement "${label}".`
          );
        }
        return res;
      };
    }
  }
  if (!isPlainObject(schema) || "promise" in schema || "resolves" in schema || typeof schema.test === "function") {
    if (!isValidTypeDescriptor(schema)) {
      throw new TypeError(`[ProtectJS] ${schemaName} has an invalid type descriptor: "${formatDescriptor(schema)}".`);
    }
    const singleCheck = compileValidator(schema);
    const expected = formatDescriptor(schema);
    return function validateSingle(value) {
      if (singleCheck(value)) return { ok: true, data: value };
      return failIssue(schemaName, "", expected, value);
    };
  }
  const keys = Object.keys(schema);
  const len = keys.length;
  const validators = new Array(len);
  const expectedLabels = new Array(len);
  const optionalFlags = new Array(len);
  const nestedSchemas = new Array(len);
  for (let i = 0; i < len; i++) {
    const k = keys[i];
    const def = schema[k];
    const isComplex = isCombinator(def) || isPlainObject(def) && !("promise" in def) && !("resolves" in def) && typeof def.test !== "function";
    if (isComplex) {
      nestedSchemas[i] = compileSchema(def, `${schemaName}.${k}`);
      validators[i] = null;
      expectedLabels[i] = formatDescriptor(def);
      optionalFlags[i] = isCombinator(def) && def[SCHEMA_KIND] === "optional";
    } else {
      if (!isValidTypeDescriptor(def)) {
        throw new TypeError(`[ProtectJS] ${schemaName}.${k} has an invalid type descriptor: "${formatDescriptor(def)}".`);
      }
      const fn = compileValidator(def);
      validators[i] = fn;
      expectedLabels[i] = formatDescriptor(def);
      optionalFlags[i] = fn(void 0);
      nestedSchemas[i] = null;
    }
  }
  return function validateObject(input) {
    if (typeof input !== "object" || input === null || Array.isArray(input)) {
      return failIssue(schemaName, "", "object", input);
    }
    let issues = null;
    for (let i = 0; i < len; i++) {
      const k = keys[i];
      const val = input[k];
      const nested = nestedSchemas[i];
      if (nested !== null) {
        if (val === void 0 && optionalFlags[i]) continue;
        const res = nested(val);
        if (!res.ok) {
          if (!issues) issues = [];
          for (let j = 0; j < res.issues.length; j++) {
            const sub = res.issues[j];
            const subPath = sub.path ? sub.path.charCodeAt(0) === 91 ? `${k}${sub.path}` : `${k}.${sub.path}` : k;
            issues.push({ ...sub, path: subPath });
          }
        }
        continue;
      }
      if (val === void 0 && !Object.prototype.hasOwnProperty.call(input, k)) {
        if (!optionalFlags[i]) {
          if (!issues) issues = [];
          issues.push({
            path: k,
            expected: expectedLabels[i],
            received: "undefined",
            message: `[ProtectJS] ${schemaName}: missing required field "${k}" (expected "${expectedLabels[i]}").`
          });
        }
        continue;
      }
      if (!validators[i](val)) {
        if (!issues) issues = [];
        issues.push({
          path: k,
          expected: expectedLabels[i],
          received: describeValueType(val),
          message: `[ProtectJS] ${schemaName}: field "${k}" must be "${expectedLabels[i]}", received "${describeValueType(val)}".`
        });
      }
    }
    if (issues) {
      return { ok: false, error: new TypeError(issues[0].message), issues };
    }
    return { ok: true, data: input };
  };
}
function validateBoundary(schema, input, schemaName = "Boundary") {
  return compileSchema(schema, schemaName)(input);
}
function createBoundary(schema, handler, options = {}) {
  if (typeof handler !== "function") {
    throw new TypeError("[ProtectJS] createBoundary(schema, handler) requires a handler function.");
  }
  const name = options.name || handler.name || "BoundaryHandler";
  const validator = compileSchema(schema, name);
  const policy = options.onViolation || "throw";
  const fallback = options.fallback;
  return function boundaryWrapper(input, ...rest) {
    const result = validator(input);
    if (!result.ok) {
      const handled = handleViolation(result.error, policy, {
        kind: "boundary",
        name,
        issues: result.issues,
        fallback
      });
      return handled.fallback;
    }
    return handler.call(this, result.data, ...rest);
  };
}

// src/signals.js
var ProtectSignalImpl = class {
  constructor(initialValue, check, expected, policy, label) {
    this._v = initialValue;
    this._ver = 0;
    this._c = check;
    this._e = expected;
    this._p = policy;
    this._l = label;
    this._s = null;
    this._m = null;
  }
  get() {
    return this._v;
  }
  peek() {
    return this._v;
  }
  get version() {
    return this._ver;
  }
  set(nextValue) {
    const prev = this._v;
    if (prev === nextValue && (prev !== 0 || 1 / prev === 1 / nextValue)) return prev;
    if (prev !== prev && nextValue !== nextValue) return prev;
    const check = this._c;
    if (check !== null && !check(nextValue)) {
      const res = handleViolation(
        new TypeError(`[ProtectJS] ${this._l} expects type "${this._e}", received "${describeValueType(nextValue)}".`),
        this._p,
        { kind: "signal", name: this._l, fallback: prev }
      );
      return res.fallback;
    }
    this._v = nextValue;
    this._ver++;
    const single = this._s;
    if (single !== null) {
      single(nextValue, prev);
    } else {
      const multi = this._m;
      if (multi !== null) {
        for (let i = 0, n = multi.length; i < n; i++) {
          multi[i](nextValue, prev);
        }
      }
    }
    return nextValue;
  }
  update(updater) {
    return this.set(updater(this._v));
  }
  subscribe(listener) {
    if (typeof listener !== "function") {
      throw new TypeError("[ProtectJS] signal.subscribe(listener) requires a function.");
    }
    if (this._s === null && this._m === null) {
      this._s = listener;
    } else {
      if (this._m === null) {
        this._m = [this._s, listener];
        this._s = null;
      } else {
        this._m.push(listener);
      }
    }
    const self = this;
    return function unsubscribe() {
      if (self._s === listener) {
        self._s = null;
      } else if (self._m !== null) {
        const idx = self._m.indexOf(listener);
        if (idx !== -1) self._m.splice(idx, 1);
        if (self._m.length === 1) {
          self._s = self._m[0];
          self._m = null;
        } else if (self._m.length === 0) {
          self._m = null;
        }
      }
    };
  }
  toJSON() {
    return this._v;
  }
};
function createSignal(initialValue, typeDescriptor = null, options = null) {
  const check = typeDescriptor ? compileBasicValidator(typeDescriptor) || (() => false) : null;
  const expected = typeDescriptor ? typeof typeDescriptor === "string" ? typeDescriptor : formatDescriptor(typeDescriptor) : null;
  const policy = options?.onViolation || GLOBAL_CONFIG.onViolation;
  const label = options?.name || "Signal";
  if (check !== null && !check(initialValue)) {
    handleViolation(
      new TypeError(`[ProtectJS] ${label} initial value must be "${expected}", received "${describeValueType(initialValue)}".`),
      policy,
      { kind: "signal", name: label }
    );
  }
  return new ProtectSignalImpl(initialValue, check, expected, policy, label);
}
function createComputed(deps, computeFn, typeDescriptor = null, options = null) {
  if (!Array.isArray(deps) || typeof computeFn !== "function") {
    throw new TypeError("[ProtectJS] createComputed(deps, computeFn) requires an array of signals and a compute function.");
  }
  const derived = createSignal(computeFn(), typeDescriptor, {
    name: options?.name || "Computed",
    onViolation: options?.onViolation
  });
  const unsubs = new Array(deps.length);
  const recompute = () => {
    derived.set(computeFn());
  };
  for (let i = 0; i < deps.length; i++) {
    unsubs[i] = deps[i].subscribe(recompute);
  }
  return {
    get: () => derived.get(),
    peek: () => derived.peek(),
    get version() {
      return derived.version;
    },
    subscribe: (listener) => derived.subscribe(listener),
    dispose() {
      for (let i = 0; i < unsubs.length; i++) unsubs[i]();
    },
    toJSON: () => derived.peek()
  };
}
function createReactiveStore(initialState, schema = null, options = {}) {
  if (!isPlainObject(initialState)) {
    throw new TypeError("[ProtectJS] createReactiveStore(initialState) requires a plain object.");
  }
  const policy = options.onViolation || GLOBAL_CONFIG.onViolation;
  const storeName = options.name || "ReactiveStore";
  const keys = Object.keys(initialState);
  const state = /* @__PURE__ */ Object.create(null);
  const validators = /* @__PURE__ */ Object.create(null);
  const expectedLabels = /* @__PURE__ */ Object.create(null);
  const keyListeners = /* @__PURE__ */ Object.create(null);
  const publicKeys = [];
  const anyListeners = [];
  let batchDepth = 0;
  let dirtyKeys = null;
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    state[k] = initialState[k];
    if (!isProtectedKey(k)) publicKeys.push(k);
    if (schema && Object.prototype.hasOwnProperty.call(schema, k)) {
      validators[k] = compileBasicValidator(schema[k]) || (() => false);
      expectedLabels[k] = formatDescriptor(schema[k]);
      if (!validators[k](initialState[k])) {
        handleViolation(
          new TypeError(`[ProtectJS] ${storeName}.${k} initial value must be "${expectedLabels[k]}", received "${describeValueType(initialState[k])}".`),
          policy,
          { kind: "store", name: storeName, key: k }
        );
      }
    }
  }
  function flushKey(k, next, prev) {
    const list = keyListeners[k];
    if (list) {
      for (let i = 0, n = list.length; i < n; i++) list[i](next, prev, k);
    }
    for (let i = 0, n = anyListeners.length; i < n; i++) {
      anyListeners[i](k, next, prev);
    }
  }
  return {
    get(key) {
      if (isProtectedKey(key)) {
        handleViolation(
          new ReferenceError(`[ProtectJS] Protected store key "${key}" on "${storeName}" cannot be read externally.`),
          policy,
          { kind: "store", name: storeName, key }
        );
        return void 0;
      }
      return state[key];
    },
    set(key, nextValue) {
      if (isProtectedKey(key)) {
        handleViolation(
          new ReferenceError(`[ProtectJS] Protected store key "${key}" on "${storeName}" cannot be modified externally.`),
          policy,
          { kind: "store", name: storeName, key }
        );
        return false;
      }
      if (!(key in state)) {
        handleViolation(
          new TypeError(`[ProtectJS] Unknown key "${key}" on locked store "${storeName}".`),
          policy,
          { kind: "store", name: storeName, key }
        );
        return false;
      }
      const prev = state[key];
      if (Object.is(prev, nextValue)) return false;
      const check = validators[key];
      if (check && !check(nextValue)) {
        handleViolation(
          new TypeError(`[ProtectJS] ${storeName}.${key} expects "${expectedLabels[key]}", received "${describeValueType(nextValue)}".`),
          policy,
          { kind: "store", name: storeName, key }
        );
        return false;
      }
      state[key] = nextValue;
      if (batchDepth > 0) {
        if (!dirtyKeys) dirtyKeys = /* @__PURE__ */ new Map();
        if (!dirtyKeys.has(key)) dirtyKeys.set(key, prev);
      } else {
        flushKey(key, nextValue, prev);
      }
      return true;
    },
    batch(fn) {
      batchDepth++;
      try {
        return fn(this);
      } finally {
        batchDepth--;
        if (batchDepth === 0 && dirtyKeys !== null) {
          const toFlush = dirtyKeys;
          dirtyKeys = null;
          toFlush.forEach((prev, k) => flushKey(k, state[k], prev));
        }
      }
    },
    subscribe(keyOrFn, maybeFn) {
      if (typeof keyOrFn === "function") {
        anyListeners.push(keyOrFn);
        return () => {
          const idx = anyListeners.indexOf(keyOrFn);
          if (idx !== -1) anyListeners.splice(idx, 1);
        };
      }
      const key = keyOrFn;
      const fn = maybeFn;
      if (!keyListeners[key]) keyListeners[key] = [];
      keyListeners[key].push(fn);
      return () => {
        const list = keyListeners[key];
        if (!list) return;
        const idx = list.indexOf(fn);
        if (idx !== -1) list.splice(idx, 1);
      };
    },
    snapshot() {
      const out = {};
      for (let i = 0, n = publicKeys.length; i < n; i++) {
        const k = publicKeys[i];
        out[k] = state[k];
      }
      return out;
    },
    toJSON() {
      return this.snapshot();
    }
  };
}

// src/protect.js
var INHERITED_INTERFACE_SYMBOL = Symbol.for("protectjs.inheritedInterface");
var PROTECT_WRAPPERS = /* @__PURE__ */ new WeakSet();
function getPropertyDescriptor(obj, prop) {
  let current = obj;
  while (current !== null && current !== void 0) {
    const desc = Object.getOwnPropertyDescriptor(current, prop);
    if (desc) return desc;
    current = Object.getPrototypeOf(current);
  }
  return void 0;
}
function mergeInheritedInterface(rawTarget) {
  const inherited = rawTarget[INHERITED_INTERFACE_SYMBOL];
  const own = rawTarget.__Interface__;
  if (inherited && isPlainObject(inherited)) {
    delete rawTarget[INHERITED_INTERFACE_SYMBOL];
    if (own === void 0) return inherited;
    if (isPlainObject(own)) {
      return { ...inherited, ...own };
    }
  }
  return own;
}
function freezeInterfaceSchema(rawInterface, className) {
  if (rawInterface === void 0) return null;
  if (!isPlainObject(rawInterface)) {
    throw new TypeError(`[ProtectJS] ${className}.__Interface__ must be a plain object.`);
  }
  const frozen = /* @__PURE__ */ Object.create(null);
  for (const [memberName, memberSpec] of Object.entries(rawInterface)) {
    if (isPlainObject(memberSpec) && !("promise" in memberSpec) && !("resolves" in memberSpec) && typeof memberSpec.test !== "function" && !isValidTypeDescriptor(memberSpec)) {
      const clonedSpec = /* @__PURE__ */ Object.create(null);
      for (const [key, val] of Object.entries(memberSpec)) {
        if (key === "__before" || key === "__after") {
          if (typeof val !== "function") {
            throw new TypeError(
              `[ProtectJS] ${className}.${memberName}.${key} must be a function, received "${describeValueType(val)}".`
            );
          }
          clonedSpec[key] = val;
        } else if (key === "__boundary" || key === "__allowExtraArgs") {
          clonedSpec[key] = Boolean(val);
        } else if (key === "__fallback") {
          clonedSpec[key] = val;
        } else if (key === "__params") {
          if (!Array.isArray(val) || !val.every(isValidTypeDescriptor)) {
            throw new TypeError(
              `[ProtectJS] ${className}.${memberName}.__params must be an array of valid type descriptors.`
            );
          }
          clonedSpec[key] = Object.freeze([...val]);
        } else if (key === "__return") {
          if (!isValidTypeDescriptor(val)) {
            throw new TypeError(
              `[ProtectJS] ${className}.${memberName}.__return has an invalid type descriptor: "${formatDescriptor(val)}".`
            );
          }
          clonedSpec[key] = Array.isArray(val) ? Object.freeze([...val]) : isPlainObject(val) ? Object.freeze({ ...val }) : val;
        } else {
          if (!isValidTypeDescriptor(val)) {
            throw new TypeError(
              `[ProtectJS] ${className}.${memberName} parameter "${key}" has an invalid type descriptor: "${formatDescriptor(val)}".`
            );
          }
          clonedSpec[key] = Array.isArray(val) ? Object.freeze([...val]) : isPlainObject(val) ? Object.freeze({ ...val }) : val;
        }
      }
      frozen[memberName] = Object.freeze(clonedSpec);
    } else if (isValidTypeDescriptor(memberSpec)) {
      frozen[memberName] = Array.isArray(memberSpec) ? Object.freeze([...memberSpec]) : memberSpec;
    } else {
      throw new TypeError(
        `[ProtectJS] ${className}.__Interface__.${memberName} must be an interface definition object or valid type descriptor.`
      );
    }
  }
  return Object.freeze(frozen);
}
function collectProtectedMetadata(instance, BaseClass) {
  const properties = [];
  const methods = [];
  for (const key of Object.getOwnPropertyNames(instance)) {
    if (isProtectedKey(key)) properties.push(key);
  }
  let proto = Object.getPrototypeOf(instance);
  while (proto && proto !== Object.prototype) {
    for (const key of Object.getOwnPropertyNames(proto)) {
      if (key !== "constructor" && isProtectedKey(key) && !methods.includes(key)) {
        methods.push(key);
      }
    }
    proto = Object.getPrototypeOf(proto);
  }
  return Object.freeze({
    Class: BaseClass.name || "AnonymousClass",
    Methods: Object.freeze(methods),
    Properties: Object.freeze(properties)
  });
}
function compileMethodContract(className, methodName, spec, method, violationPolicy) {
  const isPositional = Array.isArray(spec.__params);
  const allowExtraArgs = spec.__allowExtraArgs === true;
  const beforeHook = spec.__before || null;
  const afterHook = spec.__after || null;
  const fallback = spec.__fallback;
  const hasReturnContract = Object.prototype.hasOwnProperty.call(spec, "__return");
  const returnDescriptor = hasReturnContract ? spec.__return : void 0;
  const returnCheck = hasReturnContract ? compileValidator(returnDescriptor) : null;
  const returnLabel = hasReturnContract ? formatDescriptor(returnDescriptor) : null;
  const promiseInner = hasReturnContract ? parsePromiseInnerDescriptor(returnDescriptor) : null;
  const promiseInnerCheck = promiseInner !== null ? compileValidator(promiseInner) : null;
  const promiseInnerLabel = promiseInner !== null ? formatDescriptor(promiseInner) : null;
  const expectsPromiseDirectly = hasReturnContract && (returnDescriptor === Promise || typeof returnDescriptor === "string" && returnDescriptor.trim().toLowerCase() === "promise");
  const expectsWildcard = returnDescriptor === "*" || returnDescriptor === "any";
  const methodIsAsync = isAsyncFunction(method);
  let paramNames = null;
  let paramChecks = null;
  let paramLabels = null;
  let paramOptional = null;
  let paramAllowedSet = null;
  let paramCount = 0;
  if (isPositional) {
    paramCount = spec.__params.length;
    paramChecks = new Array(paramCount);
    paramLabels = new Array(paramCount);
    paramOptional = new Array(paramCount);
    for (let i = 0; i < paramCount; i++) {
      const d = spec.__params[i];
      const check = compileValidator(d);
      paramChecks[i] = check;
      paramLabels[i] = formatDescriptor(d);
      paramOptional[i] = check(void 0);
    }
  } else {
    paramNames = [];
    for (const k of Object.keys(spec)) {
      if (!RESERVED_INTERFACE_KEYS.has(k)) paramNames.push(k);
    }
    paramCount = paramNames.length;
    paramChecks = new Array(paramCount);
    paramLabels = new Array(paramCount);
    paramOptional = new Array(paramCount);
    paramAllowedSet = new Set(paramNames);
    for (let i = 0; i < paramCount; i++) {
      const d = spec[paramNames[i]];
      const check = compileValidator(d);
      paramChecks[i] = check;
      paramLabels[i] = formatDescriptor(d);
      paramOptional[i] = check(void 0);
    }
  }
  function validateArgsFast(args) {
    if (isPositional) {
      if (!allowExtraArgs && args.length > paramCount) {
        return new TypeError(
          `[ProtectJS] ${className}.${methodName} expects at most ${paramCount} argument(s), received ${args.length}.`
        );
      }
      for (let i = 0; i < paramCount; i++) {
        const val = args[i];
        if (i >= args.length && !paramOptional[i]) {
          return new TypeError(
            `[ProtectJS] ${className}.${methodName}: missing required argument at index ${i} (expected "${paramLabels[i]}").`
          );
        }
        if (!paramChecks[i](val)) {
          return new TypeError(
            `[ProtectJS] ${className}.${methodName}: argument at index ${i} must be of type "${paramLabels[i]}", received "${describeValueType(val)}".`
          );
        }
      }
      return null;
    }
    if (paramCount === 0) {
      if (args.length === 0) return null;
      const firstArg = args[0];
      if (firstArg !== void 0 && !isPlainObject(firstArg)) {
        return new ReferenceError(
          `[ProtectJS] ${className}.${methodName} expects a named-arguments object or no arguments, received "${describeValueType(firstArg)}".`
        );
      }
      if (firstArg !== void 0) {
        for (const providedKey in firstArg) {
          if (Object.prototype.hasOwnProperty.call(firstArg, providedKey)) {
            return new TypeError(
              `[ProtectJS] ${className}.${methodName}: "${providedKey}" is not declared in the class interface.`
            );
          }
        }
      }
      return null;
    }
    if (args.length === 0) {
      return new ReferenceError(
        `[ProtectJS] ${className}.${methodName} requires a named-arguments object (${paramNames.join(", ")}).`
      );
    }
    const provided = args[0];
    if (!isPlainObject(provided)) {
      return new ReferenceError(
        `[ProtectJS] ${className}.${methodName} requires a named-arguments object (${paramNames.join(", ")}).`
      );
    }
    for (const providedKey in provided) {
      if (Object.prototype.hasOwnProperty.call(provided, providedKey) && !paramAllowedSet.has(providedKey)) {
        return new TypeError(
          `[ProtectJS] ${className}.${methodName}: "${providedKey}" is not a specified named argument in the class interface.`
        );
      }
    }
    for (let i = 0; i < paramCount; i++) {
      const pName = paramNames[i];
      const val = provided[pName];
      if (val === void 0 && !Object.prototype.hasOwnProperty.call(provided, pName)) {
        if (!paramOptional[i]) {
          return new TypeError(
            `[ProtectJS] ${className}.${methodName}: missing required argument "${pName}" (expected "${paramLabels[i]}").`
          );
        }
        continue;
      }
      if (!paramChecks[i](val)) {
        return new TypeError(
          `[ProtectJS] ${className}.${methodName}: argument "${pName}" must be of type "${paramLabels[i]}", received "${describeValueType(val)}".`
        );
      }
    }
    return null;
  }
  function finalizeReturnFast(rawTarget, result, callParam0) {
    if (isPromiseLike(result)) {
      if (hasReturnContract) {
        if (promiseInnerCheck !== null) {
          return result.then((resolved) => {
            if (!promiseInnerCheck(resolved)) {
              const err = new TypeError(
                `[ProtectJS] ${className}.${methodName} must resolve to type "${promiseInnerLabel}", received "${describeValueType(resolved)}".`
              );
              return handleViolation(err, violationPolicy, {
                kind: "return",
                className,
                methodName,
                fallback
              }).fallback;
            }
            return afterHook ? afterHook.call(rawTarget, resolved, callParam0) : resolved;
          });
        }
        if (expectsPromiseDirectly || expectsWildcard) {
          return afterHook ? result.then((r) => afterHook.call(rawTarget, r, callParam0)) : result;
        }
        if (methodIsAsync) {
          return result.then((resolved) => {
            if (!returnCheck(resolved)) {
              const err = new TypeError(
                `[ProtectJS] ${className}.${methodName} must resolve to type "${returnLabel}", received "${describeValueType(resolved)}".`
              );
              return handleViolation(err, violationPolicy, {
                kind: "return",
                className,
                methodName,
                fallback
              }).fallback;
            }
            return afterHook ? afterHook.call(rawTarget, resolved, callParam0) : resolved;
          });
        }
        if (!returnCheck(result)) {
          const err = new TypeError(
            `[ProtectJS] ${className}.${methodName} must return type "${returnLabel}", received "${describeValueType(result)}".`
          );
          return handleViolation(err, violationPolicy, {
            kind: "return",
            className,
            methodName,
            fallback
          }).fallback;
        }
      }
      return afterHook ? result.then((r) => afterHook.call(rawTarget, r, callParam0)) : result;
    }
    if (hasReturnContract && !returnCheck(result)) {
      const err = new TypeError(
        `[ProtectJS] ${className}.${methodName} must return type "${returnLabel}", received "${describeValueType(result)}".`
      );
      return handleViolation(err, violationPolicy, {
        kind: "return",
        className,
        methodName,
        fallback
      }).fallback;
    }
    return afterHook ? afterHook.call(rawTarget, result, callParam0) : result;
  }
  if (!beforeHook && !afterHook && !methodIsAsync) {
    return function fastContractWrapper(rawTarget, args) {
      const argErr = validateArgsFast(args);
      if (argErr !== null) {
        return handleViolation(argErr, violationPolicy, {
          kind: "params",
          className,
          methodName,
          fallback
        }).fallback;
      }
      const result = method.apply(rawTarget, args);
      if (hasReturnContract) {
        if (result !== null && (typeof result === "object" || typeof result === "function") && typeof result.then === "function") {
          return finalizeReturnFast(rawTarget, result, args[0]);
        }
        if (!returnCheck(result)) {
          const err = new TypeError(
            `[ProtectJS] ${className}.${methodName} must return type "${returnLabel}", received "${describeValueType(result)}".`
          );
          return handleViolation(err, violationPolicy, {
            kind: "return",
            className,
            methodName,
            fallback
          }).fallback;
        }
      }
      return result;
    };
  }
  return function fullContractWrapper(rawTarget, args) {
    const argErr = validateArgsFast(args);
    if (argErr !== null) {
      return handleViolation(argErr, violationPolicy, {
        kind: "params",
        className,
        methodName,
        fallback
      }).fallback;
    }
    if (beforeHook) {
      const beforeResult = beforeHook.apply(rawTarget, args);
      const finalizeCall = (resolvedBefore) => {
        let effectiveArgs = args;
        if (resolvedBefore !== void 0) {
          if (isPlainObject(resolvedBefore) && args.length > 0 && isPlainObject(args[0])) {
            const origKeys = Object.keys(args[0]);
            const transformsParams = origKeys.length === 0 ? Object.keys(resolvedBefore).some((k) => k in spec && !RESERVED_INTERFACE_KEYS.has(k)) : origKeys.every((k) => k in resolvedBefore);
            if (transformsParams) {
              effectiveArgs = [resolvedBefore, ...args.slice(1)];
              if (method.length > effectiveArgs.length) {
                effectiveArgs.push(resolvedBefore);
              }
            } else {
              effectiveArgs = [...args, resolvedBefore];
            }
          } else {
            effectiveArgs = [...args, resolvedBefore];
          }
        }
        const result2 = method.apply(rawTarget, effectiveArgs);
        return finalizeReturnFast(rawTarget, result2, effectiveArgs[0]);
      };
      if (isPromiseLike(beforeResult)) {
        return beforeResult.then(finalizeCall);
      }
      return finalizeCall(beforeResult);
    }
    const result = method.apply(rawTarget, args);
    return finalizeReturnFast(rawTarget, result, args[0]);
  };
}
function __Protect__(allowExtend = false, BaseClass, options = {}) {
  if (typeof allowExtend !== "boolean") {
    throw new TypeError(
      `[ProtectJS] First argument (allowExtend) must be a boolean, received "${describeValueType(allowExtend)}".`
    );
  }
  if (typeof BaseClass !== "function" || !BaseClass.prototype) {
    throw new TypeError(
      `[ProtectJS] Second argument must be a valid class constructor, received "${describeValueType(BaseClass)}".`
    );
  }
  const className = BaseClass.name || "ProtectedClass";
  const mode = options?.mode || GLOBAL_CONFIG.mode;
  const violationPolicy = options?.onViolation || GLOBAL_CONFIG.onViolation;
  if (mode === "off") {
    if (allowExtend) return BaseClass;
    class LockedFastClass extends BaseClass {
      constructor(...args) {
        if (new.target !== LockedFastClass) {
          throw new TypeError(`[ProtectJS] Class "${className}" is locked and cannot be extended.`);
        }
        super(...args);
      }
    }
    Object.defineProperty(LockedFastClass, "name", { value: className, configurable: true });
    PROTECT_WRAPPERS.add(LockedFastClass);
    return LockedFastClass;
  }
  if (mode === "fast" || mode === "boundary") {
    class FastProtectedClass extends BaseClass {
      constructor(...args) {
        const nt = new.target;
        if (!allowExtend && nt !== FastProtectedClass) {
          throw new TypeError(`[ProtectJS] Class "${className}" is locked and cannot be extended.`);
        }
        super(...args);
        const rawTarget = this;
        if (nt !== FastProtectedClass && PROTECT_WRAPPERS.has(nt)) {
          const merged = mergeInheritedInterface(rawTarget);
          if (merged && isPlainObject(merged)) {
            Object.defineProperty(rawTarget, INHERITED_INTERFACE_SYMBOL, {
              value: merged,
              writable: true,
              enumerable: false,
              configurable: true
            });
          }
          return rawTarget;
        }
        const mergedInterface = mergeInheritedInterface(rawTarget);
        const interfaceSpec = freezeInterfaceSchema(mergedInterface, className);
        const debugEnabled = rawTarget.__Debug__ === true;
        const vault = /* @__PURE__ */ Object.create(null);
        let internalDepth = 0;
        const runInternal = (fn, callArgs) => {
          internalDepth++;
          try {
            const res = fn.apply(rawTarget, callArgs);
            if (res !== null && (typeof res === "object" || typeof res === "function") && typeof res.then === "function") {
              let released = false;
              const release = () => {
                if (!released) {
                  released = true;
                  internalDepth--;
                }
              };
              res.then(release, release);
              return res;
            }
            internalDepth--;
            return res;
          } catch (err) {
            internalDepth--;
            throw err;
          }
        };
        const ownNames = Object.getOwnPropertyNames(rawTarget);
        for (let i = 0; i < ownNames.length; i++) {
          const k = ownNames[i];
          if (!isProtectedKey(k)) continue;
          const isInterfaceKey = k === "__Interface__";
          vault[k] = isInterfaceKey && interfaceSpec !== null ? interfaceSpec : rawTarget[k];
          Object.defineProperty(rawTarget, k, {
            enumerable: false,
            configurable: true,
            get() {
              if (internalDepth === 0) {
                const err = new ReferenceError(
                  `[ProtectJS] Protected property or method "${k}" on "${className}" cannot be accessed from outside its class execution context.`
                );
                return handleViolation(err, violationPolicy, { kind: "access", className, prop: k }).fallback;
              }
              return vault[k];
            },
            set(nextVal) {
              if (internalDepth === 0) {
                const err = new ReferenceError(
                  `[ProtectJS] Protected property or method "${k}" on "${className}" cannot be modified from outside its class execution context.`
                );
                handleViolation(err, violationPolicy, { kind: "mutation", className, prop: k });
                return;
              }
              if (isInterfaceKey) return;
              vault[k] = nextVal;
            }
          });
        }
        PROTECTED_VAULT.set(rawTarget, vault);
        if (debugEnabled && typeof console !== "undefined" && typeof console.info === "function") {
          const meta = collectProtectedMetadata(rawTarget, BaseClass);
          console.info("__Protected__", {
            Mode: mode,
            Class: meta.Class,
            Properties: meta.Properties,
            Methods: meta.Methods,
            Interface: interfaceSpec ? Object.freeze(Object.keys(interfaceSpec)) : Object.freeze([])
          });
        }
        const handledProps = /* @__PURE__ */ new Set();
        let proto = Object.getPrototypeOf(rawTarget);
        while (proto && proto !== Object.prototype) {
          const names = Object.getOwnPropertyNames(proto);
          for (let i = 0; i < names.length; i++) {
            const prop = names[i];
            if (prop === "constructor" || handledProps.has(prop)) continue;
            handledProps.add(prop);
            const desc = Object.getOwnPropertyDescriptor(proto, prop);
            if (!desc) continue;
            if (isProtectedKey(prop)) {
              if (typeof desc.value === "function") {
                const origMethod = desc.value;
                Object.defineProperty(rawTarget, prop, {
                  enumerable: false,
                  configurable: true,
                  writable: false,
                  value: function(...callArgs) {
                    if (internalDepth === 0) {
                      const err = new ReferenceError(
                        `[ProtectJS] Protected property or method "${prop}" on "${className}" cannot be accessed from outside its class execution context.`
                      );
                      return handleViolation(err, violationPolicy, { kind: "access", className, prop }).fallback;
                    }
                    return origMethod.apply(rawTarget, callArgs);
                  }
                });
              }
              continue;
            }
            if (typeof desc.get === "function" || typeof desc.set === "function") {
              const memberSpec = interfaceSpec && prop in interfaceSpec ? interfaceSpec[prop] : null;
              const enforceContract = memberSpec !== null && (mode === "fast" || isPlainObject(memberSpec) && memberSpec.__boundary === true);
              const getExpected = enforceContract ? isPlainObject(memberSpec) && !("promise" in memberSpec) && !("resolves" in memberSpec) && typeof memberSpec.test !== "function" && !isValidTypeDescriptor(memberSpec) ? memberSpec.__return : memberSpec : void 0;
              const setExpected = enforceContract ? isPlainObject(memberSpec) && !("promise" in memberSpec) && !("resolves" in memberSpec) && typeof memberSpec.test !== "function" && !isValidTypeDescriptor(memberSpec) ? memberSpec.value ?? memberSpec.__return : memberSpec : void 0;
              const getCheck = getExpected !== void 0 ? compileValidator(getExpected) : null;
              const getLabel = getExpected !== void 0 ? formatDescriptor(getExpected) : null;
              const setCheck = setExpected !== void 0 ? compileValidator(setExpected) : null;
              const setLabel = setExpected !== void 0 ? formatDescriptor(setExpected) : null;
              const origGet = desc.get;
              const origSet = desc.set;
              Object.defineProperty(rawTarget, prop, {
                enumerable: desc.enumerable,
                configurable: true,
                get: origGet ? function() {
                  const val = runInternal(origGet, []);
                  if (getCheck && !getCheck(val)) {
                    const err = new TypeError(
                      `[ProtectJS] ${className} getter "${prop}" must return type "${getLabel}", received "${describeValueType(val)}".`
                    );
                    return handleViolation(err, violationPolicy, { kind: "getter", className, prop }).fallback;
                  }
                  return val;
                } : void 0,
                set: origSet ? function(val) {
                  if (setCheck && !setCheck(val)) {
                    const err = new TypeError(
                      `[ProtectJS] ${className} setter "${prop}" expects type "${setLabel}", received "${describeValueType(val)}".`
                    );
                    handleViolation(err, violationPolicy, { kind: "setter", className, prop });
                    return;
                  }
                  runInternal(origSet, [val]);
                } : function() {
                  const err = new TypeError(
                    `[ProtectJS] Cannot assign to read-only property "${prop}" on "${className}".`
                  );
                  handleViolation(err, violationPolicy, { kind: "readonly", className, prop });
                }
              });
              continue;
            }
            if (typeof desc.value === "function") {
              const origMethod = desc.value;
              const spec = interfaceSpec && prop in interfaceSpec && isPlainObject(interfaceSpec[prop]) && !isValidTypeDescriptor(interfaceSpec[prop]) ? interfaceSpec[prop] : null;
              const shouldValidate = spec !== null && (mode === "fast" || spec.__boundary === true);
              if (shouldValidate) {
                const compiled = compileMethodContract(className, prop, spec, origMethod, violationPolicy);
                Object.defineProperty(rawTarget, prop, {
                  value: function(...callArgs) {
                    return runInternal(() => compiled(rawTarget, callArgs), []);
                  },
                  writable: false,
                  enumerable: false,
                  configurable: false
                });
              } else {
                Object.defineProperty(rawTarget, prop, {
                  value: function(...callArgs) {
                    return runInternal(origMethod, callArgs);
                  },
                  writable: false,
                  enumerable: false,
                  configurable: false
                });
              }
            }
          }
          proto = Object.getPrototypeOf(proto);
        }
        Object.defineProperty(rawTarget, "__v_skip", {
          value: true,
          writable: false,
          enumerable: false,
          configurable: false
        });
        if (typeof rawTarget.toJSON !== "function") {
          Object.defineProperty(rawTarget, "toJSON", {
            value() {
              return toPlain(rawTarget);
            },
            writable: false,
            enumerable: false,
            configurable: true
          });
        }
        if (!allowExtend) {
          Object.seal(rawTarget);
        }
      }
    }
    Object.defineProperty(FastProtectedClass, "name", { value: className, configurable: true });
    PROTECT_WRAPPERS.add(FastProtectedClass);
    return FastProtectedClass;
  }
  class ProtectedClass extends BaseClass {
    constructor(...args) {
      super(...args);
      const rawTarget = this;
      const nt = new.target;
      if (nt !== ProtectedClass && nt !== ProxiedClass && PROTECT_WRAPPERS.has(nt)) {
        const merged = mergeInheritedInterface(rawTarget);
        if (merged && isPlainObject(merged)) {
          Object.defineProperty(rawTarget, INHERITED_INTERFACE_SYMBOL, {
            value: merged,
            writable: true,
            enumerable: false,
            configurable: true
          });
        }
        return rawTarget;
      }
      const mergedInterface = mergeInheritedInterface(rawTarget);
      const interfaceSpec = freezeInterfaceSchema(mergedInterface, className);
      const debugEnabled = rawTarget.__Debug__ === true;
      const protectedMeta = collectProtectedMetadata(rawTarget, BaseClass);
      if (interfaceSpec !== null) {
        Object.defineProperty(rawTarget, "__Interface__", {
          value: interfaceSpec,
          writable: false,
          enumerable: false,
          configurable: true
        });
      }
      if (debugEnabled && typeof console !== "undefined" && typeof console.info === "function") {
        console.info("__Protected__", {
          Class: protectedMeta.Class,
          Properties: protectedMeta.Properties,
          Methods: protectedMeta.Methods,
          Interface: interfaceSpec ? Object.freeze(Object.keys(interfaceSpec)) : Object.freeze([])
        });
      }
      const getterChecks = interfaceSpec ? /* @__PURE__ */ new Map() : null;
      const setterChecks = interfaceSpec ? /* @__PURE__ */ new Map() : null;
      if (interfaceSpec) {
        for (const [k, memberSpec] of Object.entries(interfaceSpec)) {
          const isContractObj = isPlainObject(memberSpec) && !isValidTypeDescriptor(memberSpec);
          const getExpected = isContractObj ? memberSpec.__return : memberSpec;
          if (getExpected !== void 0) {
            getterChecks.set(k, {
              check: compileValidator(getExpected),
              label: formatDescriptor(getExpected)
            });
          }
          const setExpected = isContractObj ? memberSpec.value ?? memberSpec.__return : memberSpec;
          if (setExpected !== void 0) {
            setterChecks.set(k, {
              check: compileValidator(setExpected),
              label: formatDescriptor(setExpected)
            });
          }
        }
      }
      const methodWrapperCache = /* @__PURE__ */ new Map();
      let accessorMap = null;
      const collectAccessors = (obj) => {
        let cur = obj;
        while (cur && cur !== Object.prototype) {
          const names = Object.getOwnPropertyNames(cur);
          for (let i = 0, n = names.length; i < n; i++) {
            const k = names[i];
            if (k === "constructor" || isProtectedKey(k)) continue;
            if (accessorMap && accessorMap.has(k)) continue;
            const d = Object.getOwnPropertyDescriptor(cur, k);
            if (d && (typeof d.get === "function" || typeof d.set === "function")) {
              if (!accessorMap) accessorMap = /* @__PURE__ */ new Map();
              accessorMap.set(k, d);
            }
          }
          cur = Object.getPrototypeOf(cur);
        }
      };
      collectAccessors(rawTarget);
      const createMethodWrapper = (prop, method) => {
        const existing = methodWrapperCache.get(prop);
        if (existing) return existing;
        const spec = interfaceSpec && prop in interfaceSpec && isPlainObject(interfaceSpec[prop]) && !isValidTypeDescriptor(interfaceSpec[prop]) ? interfaceSpec[prop] : null;
        let wrapped;
        if (!spec) {
          wrapped = function(...callArgs) {
            return method.apply(rawTarget, callArgs);
          };
        } else {
          const compiled = compileMethodContract(className, prop, spec, method, violationPolicy);
          wrapped = function(...callArgs) {
            return compiled(rawTarget, callArgs);
          };
        }
        methodWrapperCache.set(prop, wrapped);
        return wrapped;
      };
      const defaultToJSON = () => toPlain(rawTarget);
      const instanceHandler = {
        get(target, prop) {
          if (typeof prop === "symbol") {
            if (prop === RAW_TARGET_SYMBOL) return target;
            if (prop === INSPECT_SYMBOL) {
              return () => ({
                ...toPlain(target),
                "[ProtectJS]": `${className} (${protectedMeta.Properties.length} protected props)`
              });
            }
            const value2 = Reflect.get(target, prop, target);
            return typeof value2 === "function" ? value2.bind(target) : value2;
          }
          if (prop.charCodeAt(0) === 95 && prop.charCodeAt(1) === 95) {
            if (prop === "__v_skip") return true;
            const err = new ReferenceError(
              `[ProtectJS] Protected property or method "${prop}" on "${className}" cannot be accessed from outside its class execution context.`
            );
            return handleViolation(err, violationPolicy, { kind: "access", className, prop }).fallback;
          }
          if (accessorMap !== null) {
            const descriptor = accessorMap.get(prop);
            if (descriptor && typeof descriptor.get === "function") {
              const val = descriptor.get.call(target);
              if (getterChecks) {
                const gc = getterChecks.get(prop);
                if (gc && !gc.check(val)) {
                  const err = new TypeError(
                    `[ProtectJS] ${className} getter "${prop}" must return type "${gc.label}", received "${describeValueType(val)}".`
                  );
                  return handleViolation(err, violationPolicy, { kind: "getter", className, prop }).fallback;
                }
              }
              return val;
            }
          }
          if (prop === "toJSON" && typeof target.toJSON !== "function") {
            return defaultToJSON;
          }
          const value = target[prop];
          if (typeof value === "function") {
            if (OBJECT_PROTO_KEYS.has(prop) && !(interfaceSpec && prop in interfaceSpec)) {
              return value.bind(target);
            }
            return createMethodWrapper(prop, value);
          }
          return value;
        },
        set(target, prop, value) {
          if (typeof prop === "symbol") {
            return Reflect.set(target, prop, value, target);
          }
          if (prop.charCodeAt(0) === 95 && prop.charCodeAt(1) === 95) {
            const err = new ReferenceError(
              `[ProtectJS] Protected property or method "${prop}" on "${className}" cannot be modified from outside its class execution context.`
            );
            handleViolation(err, violationPolicy, { kind: "mutation", className, prop });
            return true;
          }
          if (accessorMap !== null) {
            const descriptor = accessorMap.get(prop);
            if (descriptor) {
              if (typeof descriptor.set !== "function") {
                const err = new TypeError(
                  `[ProtectJS] Cannot assign to read-only property "${prop}" on "${className}".`
                );
                handleViolation(err, violationPolicy, { kind: "readonly", className, prop });
                return true;
              }
              if (setterChecks) {
                const sc = setterChecks.get(prop);
                if (sc && !sc.check(value)) {
                  const err = new TypeError(
                    `[ProtectJS] ${className} setter "${prop}" expects type "${sc.label}", received "${describeValueType(value)}".`
                  );
                  handleViolation(err, violationPolicy, { kind: "setter", className, prop });
                  return true;
                }
              }
              descriptor.set.call(target, value);
              return true;
            }
          }
          const existing = target[prop];
          if (typeof existing === "function") {
            const err = new ReferenceError(
              `[ProtectJS] Method "${prop}" on "${className}" cannot be overwritten from outside its class execution context.`
            );
            handleViolation(err, violationPolicy, { kind: "overwrite", className, prop });
            return true;
          }
          if (!allowExtend && existing === void 0 && !(prop in target)) {
            const err = new TypeError(
              `[ProtectJS] Cannot add new property "${prop}" to locked instance of "${className}".`
            );
            handleViolation(err, violationPolicy, { kind: "extend", className, prop });
            return true;
          }
          target[prop] = value;
          return true;
        },
        has(target, prop) {
          if (isProtectedKey(prop)) return false;
          return Reflect.has(target, prop);
        },
        deleteProperty(target, prop) {
          if (isProtectedKey(prop)) {
            const err = new ReferenceError(
              `[ProtectJS] Protected property or method "${prop}" on "${className}" cannot be deleted from outside its class execution context.`
            );
            handleViolation(err, violationPolicy, { kind: "delete", className, prop });
            return false;
          }
          if (typeof target[prop] === "function") {
            const err = new ReferenceError(
              `[ProtectJS] Method "${prop}" on "${className}" cannot be deleted.`
            );
            handleViolation(err, violationPolicy, { kind: "delete", className, prop });
            return false;
          }
          if (!allowExtend) {
            const err = new TypeError(
              `[ProtectJS] Cannot delete property "${prop}" on locked instance of "${className}".`
            );
            handleViolation(err, violationPolicy, { kind: "delete", className, prop });
            return false;
          }
          return Reflect.deleteProperty(target, prop);
        },
        ownKeys(target) {
          return Reflect.ownKeys(target).filter((key) => !isProtectedKey(key));
        },
        getOwnPropertyDescriptor(target, prop) {
          if (isProtectedKey(prop)) return void 0;
          return Reflect.getOwnPropertyDescriptor(target, prop);
        },
        defineProperty(target, prop, descriptor) {
          if (isProtectedKey(prop)) {
            const err = new ReferenceError(
              `[ProtectJS] Cannot define protected property "${prop}" on "${className}" from outside its class execution context.`
            );
            handleViolation(err, violationPolicy, { kind: "define", className, prop });
            return false;
          }
          if (typeof target[prop] === "function") {
            const err = new ReferenceError(
              `[ProtectJS] Cannot redefine method "${prop}" on "${className}".`
            );
            handleViolation(err, violationPolicy, { kind: "define", className, prop });
            return false;
          }
          if (!allowExtend && !Object.prototype.hasOwnProperty.call(target, prop)) {
            const err = new TypeError(
              `[ProtectJS] Cannot define new property "${prop}" on locked instance of "${className}".`
            );
            handleViolation(err, violationPolicy, { kind: "define", className, prop });
            return false;
          }
          const ok = Reflect.defineProperty(target, prop, descriptor);
          if (ok && descriptor && (typeof descriptor.get === "function" || typeof descriptor.set === "function")) {
            if (!accessorMap) accessorMap = /* @__PURE__ */ new Map();
            accessorMap.set(prop, descriptor);
          }
          return ok;
        },
        setPrototypeOf() {
          const err = new TypeError(
            `[ProtectJS] Cannot modify the prototype chain of a protected "${className}" instance.`
          );
          handleViolation(err, violationPolicy, { kind: "prototype", className });
          return false;
        }
      };
      return new Proxy(rawTarget, instanceHandler);
    }
  }
  Object.defineProperty(ProtectedClass, "name", {
    value: className,
    configurable: true
  });
  PROTECT_WRAPPERS.add(ProtectedClass);
  const ProxiedClass = new Proxy(ProtectedClass, {
    apply() {
      throw new TypeError(`[ProtectJS] Class "${className}" cannot be invoked without "new".`);
    },
    construct(target, args, newTarget) {
      if (!allowExtend && newTarget !== ProxiedClass) {
        throw new TypeError(`[ProtectJS] Class "${className}" is locked and cannot be extended.`);
      }
      return Reflect.construct(target, args, newTarget);
    },
    get(target, prop) {
      if (typeof prop === "symbol") {
        const value2 = Reflect.get(target, prop, target);
        return typeof value2 === "function" ? value2.bind(target) : value2;
      }
      if (isProtectedKey(prop)) {
        throw new ReferenceError(
          `[ProtectJS] Protected static member "${prop}" on "${className}" cannot be accessed from outside its class.`
        );
      }
      if (prop === "prototype") {
        return Reflect.get(target, prop, target);
      }
      const descriptor = getPropertyDescriptor(target, prop);
      if (descriptor && typeof descriptor.get === "function") {
        return descriptor.get.call(BaseClass);
      }
      const value = Reflect.get(target, prop, BaseClass);
      if (typeof value === "function") {
        return value.bind(BaseClass);
      }
      return value;
    },
    set(target, prop, value) {
      if (isProtectedKey(prop)) {
        throw new ReferenceError(
          `[ProtectJS] Protected static member "${prop}" on "${className}" cannot be modified from outside its class.`
        );
      }
      if (prop === "prototype") {
        throw new TypeError(`[ProtectJS] Cannot reassign prototype of protected class "${className}".`);
      }
      const descriptor = getPropertyDescriptor(target, prop);
      if (descriptor && typeof descriptor.set === "function") {
        descriptor.set.call(BaseClass, value);
        return true;
      }
      if (!allowExtend && !(prop in target)) {
        throw new TypeError(`[ProtectJS] Cannot add static property "${prop}" to locked class "${className}".`);
      }
      return Reflect.set(target, prop, value, BaseClass);
    },
    has(target, prop) {
      if (isProtectedKey(prop)) return false;
      return Reflect.has(target, prop);
    },
    deleteProperty(target, prop) {
      if (isProtectedKey(prop)) {
        throw new ReferenceError(
          `[ProtectJS] Protected static member "${prop}" on "${className}" cannot be deleted.`
        );
      }
      return Reflect.deleteProperty(target, prop);
    },
    ownKeys(target) {
      return Reflect.ownKeys(target).filter((key) => !isProtectedKey(key));
    },
    getOwnPropertyDescriptor(target, prop) {
      if (isProtectedKey(prop)) return void 0;
      return Reflect.getOwnPropertyDescriptor(target, prop);
    },
    setPrototypeOf() {
      throw new TypeError(`[ProtectJS] Cannot modify the prototype chain of protected class "${className}".`);
    }
  });
  PROTECT_WRAPPERS.add(ProxiedClass);
  return ProxiedClass;
}
__Protect__.VERSION = VERSION;
__Protect__.configure = configureProtect;
__Protect__.getConfig = getProtectConfig;
__Protect__.defineContract = defineContract;
__Protect__.compileValidator = compileValidator;
__Protect__.compileSchema = compileSchema;
__Protect__.validate = validateBoundary;
__Protect__.boundary = createBoundary;
__Protect__.literal = literal;
__Protect__.oneOf = oneOf;
__Protect__.arrayOf = arrayOf;
__Protect__.optional = optional;
__Protect__.nullable = nullable;
__Protect__.discriminatedUnion = discriminatedUnion;
__Protect__.lazy = lazy;
__Protect__.refine = refine;
__Protect__.pattern = pattern;
__Protect__.range = range;
__Protect__.minLength = minLength;
__Protect__.maxLength = maxLength;
__Protect__.email = email;
__Protect__.signal = createSignal;
__Protect__.computed = createComputed;
__Protect__.store = createReactiveStore;
__Protect__.toPlain = toPlain;
if (typeof globalThis !== "undefined") {
  try {
    if (globalThis.__Protect__ !== __Protect__) {
      globalThis.__Protect__ = __Protect__;
    }
  } catch {
  }
}
var protect_default = __Protect__;
export {
  VERSION,
  __Protect__,
  arrayOf,
  compileSchema,
  compileValidator,
  configureProtect,
  createBoundary,
  createComputed,
  createReactiveStore,
  createSignal,
  protect_default as default,
  defineContract,
  describeValueType,
  discriminatedUnion,
  email,
  getProtectConfig,
  isValidTypeDescriptor,
  lazy,
  literal,
  maxLength,
  minLength,
  nullable,
  oneOf,
  optional,
  pattern,
  range,
  refine,
  toPlain,
  validateBoundary
};
/**
 * ProtectJS v3.1.0 — Internal Shared Primitives
 * @license MIT
 */
/**
 * ProtectJS v3.1.0 — Lightweight Monomorphic Type Predicate Compiler
 * Shared by `protectjs/signals`, `protectjs/boundary`, and `protectjs` with zero schema-combinator bloat.
 * @license MIT
 */
/**
 * ProtectJS v3.1.0 — Pre-Compiled Validators, Schema Combinators & Boundary Engine
 *
 * Zero-dependency, depth-aware DSL parser + composable combinators:
 * `literal`, `oneOf`, `arrayOf`, `optional`, `nullable`, `discriminatedUnion`,
 * `lazy` (recursive schemas), `refine`, `pattern`, `range`, `minLength`, `maxLength`, `email`.
 *
 * @license MIT
 */
/**
 * ProtectJS v3.1.0 — Standalone Zero-Proxy Reactive Signals Entry (`protectjs/signals`)
 *
 * Monomorphic V8 prototype signals (`createSignal`), derived computed values (`createComputed`),
 * and slot-indexed batched reactive stores (`createReactiveStore`) with optional type checking.
 * Zero class wrappers, zero Proxies, zero VDOM diffing.
 *
 * @license MIT
 */
/**
 * ProtectJS v3.1.0 — Full Runtime Engine
 * Design-by-Contract Class Protection + Composable Boundary Validation + Zero-Proxy Signals.
 *
 * - 4 runtime modes: 'strict' (full Proxy), 'fast' (Zero-Proxy public slots + real WeakMap `__` guards),
 *   'boundary' (edge `__boundary: true` contracts only), and 'off' (native stripped class).
 * - Multi-level protected inheritance (`__Protect__(..., class Child extends Parent {})`) with
 *   deferred single-pass finalization, automatic parent `__Interface__` merging, and zero double-Proxies.
 * - Pre-compiled monomorphic validators, composable combinators, and fail-safe `onViolation` policies.
 * - Security model: in-process architectural encapsulation & boundary validation (not server-side auth).
 *
 * @license MIT
 */
//# sourceMappingURL=protect.esm.js.map
