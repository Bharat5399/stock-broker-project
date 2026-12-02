const fs = require("fs");
const path = require("path");
const YAML = require("yaml");

// The API documentation is written by hand in openapi.yaml and shown with
// Swagger UI at /api-docs.
const openApiSpec = YAML.parse(fs.readFileSync(path.join(__dirname, "openapi.yaml"), "utf8"));

module.exports = { openApiSpec };
