import React from "react";

const team = [
  {
    name: "Nithin Kamath",
    role: "Founder, CEO",
    photo: "https://zerodha.com/static/images/nithin-kamath.jpg",
    bio: "Nithin bootstrapped and founded Zerodha in 2010 to overcome the hurdles he faced during his decade long stint as a trader. Today, Zerodha has changed the landscape of the Indian broking industry. He is a member of the SEBI Secondary Market Advisory Committee (SMAC) and the Market Data Advisory Committee (MDAC). Playing basketball is his zen.",
    links: [
      { label: "Homepage", url: "https://nithinkamath.me/" },
      { label: "TradingQnA", url: "https://tradingqna.com/u/nithin/summary" },
      { label: "Twitter", url: "https://twitter.com/Nithin0dha" },
    ],
  },
  {
    name: "Nikhil Kamath",
    role: "Co-founder & CFO",
    photo: "https://zerodha.com/static/images/Nikhil.jpg",
    bio: "Nikhil is an astute and experienced investor, and he heads financial planning at Zerodha. An avid reader, he always appreciates a good game of chess.",
    links: [],
  },
  {
    name: "Dr. Kailash Nadh",
    role: "CTO",
    photo: "https://zerodha.com/static/images/Kailash.jpg",
    bio: "Kailash has a PhD in Artificial Intelligence & Computational Linguistics, and is the brain behind all our technology and products. He has been a developer from his adolescence and continues to write code every day.",
    links: [],
  },
  {
    name: "Venu Madhav",
    role: "COO",
    photo: "https://zerodha.com/static/images/Venu.jpg",
    bio: "Venu is the backbone of Zerodha taking care of operations and ensuring that we are compliant to rules and regulations. He has over a dozen certifications in financial markets and is also proficient in technical analysis. Workouts, cycling, and adventuring is what he does outside of Zerodha.",
    links: [],
  },
  {
    name: "Seema Patil",
    role: "Director",
    photo: "https://zerodha.com/static/images/Seema.jpg",
    bio: "Seema, who has led the quality team since the beginning of Zerodha, is now a director. She is an extremely disciplined fitness enthusiast.",
    links: [],
  },
  {
    name: "Karthik Rangappa",
    role: "Chief of Education",
    photo: "https://zerodha.com/static/images/karthik.jpg",
    bio: 'Karthik "Guru" Rangappa single handedly wrote Varsity, Zerodha\'s massive educational program. He heads investor education initiatives at Zerodha and loves stock markets, classic rock, single malts, and photography.',
    links: [],
  },
  {
    name: "Austin Prakesh",
    role: "Director Strategy",
    photo: "https://zerodha.com/static/images/Austin.jpg",
    bio: "Austin is a successful self-made entrepreneur from Singapore. His area of specialty revolves around helping organisations grow by optimizing revenue streams and creating growth strategies. He is a boxing enthusiast and loves collecting exquisite watches.",
    links: [],
  },
];

function Team() {
  return (
    <div className="container">
      <div className="row p-3 mt-5 border-top">
        <h1 className="text-center ">People</h1>
      </div>

      {team.map((member, idx) => (
        <div
          className="row p-3 text-muted"
          style={{ lineHeight: "1.8", fontSize: "1.2em" }}
          key={member.name}
        >
          {idx % 2 === 0 ? (
            <>
              <div className="col-md-6 p-3 text-center">
                <img
                  src={member.photo}
                  alt={member.name}
                  style={{ borderRadius: "100%", width: "50%" }}
                />
                <h4 className="mt-4">{member.name}</h4>
                <h6>{member.role}</h6>
              </div>
              <div className="col-md-6 p-3">
                <p>{member.bio}</p>
                {member.links.length > 0 && (
                  <p>
                    Connect on{" "}
                    {member.links.map((l, i) => (
                      <React.Fragment key={l.label}>
                        <a href={l.url} target="_blank" rel="noreferrer">
                          {l.label}
                        </a>
                        {i < member.links.length - 1 ? " / " : ""}
                      </React.Fragment>
                    ))}
                  </p>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="col-md-6 p-3">
                <p>{member.bio}</p>
                {member.links.length > 0 && (
                  <p>
                    Connect on{" "}
                    {member.links.map((l, i) => (
                      <React.Fragment key={l.label}>
                        <a href={l.url} target="_blank" rel="noreferrer">
                          {l.label}
                        </a>
                        {i < member.links.length - 1 ? " / " : ""}
                      </React.Fragment>
                    ))}
                  </p>
                )}
              </div>
              <div className="col-md-6 p-3 text-center">
                <img
                  src={member.photo}
                  alt={member.name}
                  style={{ borderRadius: "100%", width: "50%" }}
                />
                <h4 className="mt-4">{member.name}</h4>
                <h6>{member.role}</h6>
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

export default Team;
