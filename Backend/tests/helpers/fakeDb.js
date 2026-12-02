// A tiny in-memory stand-in for Mongoose models, so the real routes and
// controllers can be tested without MongoDB. Require this file FIRST in a test.
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret-test-secret-test-secret";

function makeModel({ unique = [] } = {}) {
  const docs = [];
  let nextId = 1;

  const matches = (d, q) =>
    Object.entries(q).every(([k, v]) => {
      const val = d[k];
      if (v && typeof v === "object" && !(v instanceof Date)) {
        return Object.entries(v).every(([op, x]) => {
          if (op === "$gte") return val >= x;
          if (op === "$lte") return val <= x;
          if (op === "$exists") return (val !== undefined) === x;
          throw new Error("unsupported operator " + op);
        });
      }
      return String(val) === String(v);
    });

  const apply = (d, u) => {
    for (const [k, v] of Object.entries(u.$inc || {})) d[k] = (d[k] || 0) + v;
    for (const [k, v] of Object.entries(u.$set || {})) d[k] = v;
  };

  // Query result that can be awaited, and also supports .select() like Mongoose
  const query = (get) => ({
    select() {
      return this;
    },
    then(res, rej) {
      return Promise.resolve(get()).then(res, rej);
    },
  });

  return {
    docs,
    findOne: (q) => query(() => docs.find((d) => matches(d, q)) || null),
    findById: (id) => query(() => docs.find((d) => String(d._id) === String(id)) || null),
    find(q) {
      let out = docs.filter((d) => matches(d, q));
      return {
        sort(spec) {
          const [[k, dir]] = Object.entries(spec);
          out = [...out].sort((a, b) => (a[k] > b[k] ? 1 : -1) * dir);
          return this;
        },
        then(res, rej) {
          return Promise.resolve(out).then(res, rej);
        },
      };
    },
    async create(doc) {
      for (const field of unique) {
        if (docs.some((d) => d[field] === doc[field])) {
          const e = new Error("duplicate key");
          e.code = 11000;
          throw e;
        }
      }
      const d = { ...doc, _id: String(nextId++), createdAt: new Date(Date.now()) };
      docs.push(d);
      return d;
    },
    async findOneAndUpdate(q, u, opts = {}) {
      const d = docs.find((x) => matches(x, q));
      if (!d) return null;
      const before = { ...d };
      apply(d, u);
      return opts.new ? { ...d } : before;
    },
    async updateOne(q, u) {
      const d = docs.find((x) => matches(x, q));
      if (d) apply(d, u);
    },
    async deleteOne(q) {
      const i = docs.findIndex((x) => matches(x, q));
      if (i >= 0) docs.splice(i, 1);
    },
  };
}

const fakes = {
  UserModel: makeModel({ unique: ["email"] }),
  HoldingsModel: makeModel(),
  OrdersModel: makeModel(),
};

for (const [name, model] of Object.entries(fakes)) {
  const file = require.resolve(`../../model/${name}`);
  require.cache[file] = { id: file, filename: file, loaded: true, exports: { [name]: model } };
}

module.exports = { fakes, makeModel };
