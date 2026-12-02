import React from "react";

// Edit these to make the card yours.
const FOUNDER = {
  name: "Bharat",
  role: "Creator and full-stack developer",
  photo: "/brand/art/avatar-bharat.svg", // replace with your own photo if you like
  bio: "Bharat designed and built Axovest end to end: the React landing site and dashboard, the Express API, the MongoDB data model and the secure login system. He is an aspiring full-stack developer who enjoys turning real-world products into clean, working software.",
  links: [
    { label: "GitHub", url: "https://github.com/Bharat5399" },
    // { label: "LinkedIn", url: "https://www.linkedin.com/in/your-profile" },
  ],
};

function Team() {
  return (
    <div className="container">
      <div className="row p-3 mt-5 border-top">
        <h1 className="text-center">The developer</h1>
      </div>

      <div
        className="row p-3 mb-5 text-muted"
        style={{ lineHeight: "1.8", fontSize: "1.2em" }}
      >
        <div className="col-md-6 p-3 text-center">
          <img
            src={FOUNDER.photo}
            alt={FOUNDER.name}
            style={{ borderRadius: "100%", width: "50%" }}
          />
          <h4 className="mt-4">{FOUNDER.name}</h4>
          <h6>{FOUNDER.role}</h6>
        </div>
        <div className="col-md-6 p-3">
          <p>{FOUNDER.bio}</p>
          {FOUNDER.links.length > 0 && (
            <p>
              Connect on{" "}
              {FOUNDER.links.map((l, i) => (
                <React.Fragment key={l.label}>
                  <a href={l.url} target="_blank" rel="noreferrer">
                    {l.label}
                  </a>
                  {i < FOUNDER.links.length - 1 ? " / " : ""}
                </React.Fragment>
              ))}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Team;
