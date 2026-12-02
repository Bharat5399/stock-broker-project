import React from "react";

const STACK = [
  { name: "React", role: "Landing site and dashboard UI, built as two separate apps" },
  { name: "Node.js + Express", role: "REST API with protected routes and validation" },
  { name: "MongoDB + Mongoose", role: "Users, holdings, positions and orders, linked per user" },
  { name: "JWT + bcrypt", role: "Signed expiring sessions and hashed passwords" },
  { name: "Axios", role: "API client that attaches the token automatically" },
  { name: "Bootstrap", role: "Responsive layout and components on the landing site" },
];

function TechStack() {
  return (
    <div className="container mt-5 mb-5" id="stack">
      <div className="row p-5 border-top text-center">
        <h1 className="fs-2">Under the hood</h1>
        <p className="text-muted mt-2">
          The technology behind Axovest, chosen for clarity and reliability.
        </p>
      </div>
      <div className="row g-4 pb-5">
        {STACK.map((item) => (
          <div className="col-md-4" key={item.name}>
            <div className="border rounded-3 p-4 h-100">
              <h4 className="fs-5" style={{ color: "#047857" }}>
                {item.name}
              </h4>
              <p className="text-muted mb-0">{item.role}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TechStack;
