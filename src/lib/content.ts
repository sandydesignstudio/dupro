/**
 * All company information below is taken from duproconsultants.com
 * (home, about, services, clients, portfolio, testimonials, careers, contact).
 * Nothing here is invented: where the source site gives no detail (for example a
 * project's city) the field is left out rather than guessed.
 */

export const company = {
  name: "Dupro Consultants",
  legalName: "Dupro Consultants Pvt. Ltd",
  tagline: "We craft spaces that are modern, sophisticated and corporate.",
  positioning: "Turnkey interior solutions for medium and large-scale fast-track projects.",
  motto: "Total conformity to requirements.",
  address: {
    lines: ["New # 23, Old # 9A,", "R.A. Puram, 7th Main Road,", "Chennai, Tamil Nadu 600028"],
    street: "New # 23, Old # 9A, R.A. Puram, 7th Main Road",
    city: "Chennai",
    region: "Tamil Nadu",
    postalCode: "600028",
    country: "IN",
  },
  phone: "+91 44 2433 1255",
  phoneHref: "tel:+914424331255",
  fax: "+91 44 2433 1256",
  email: "info@duproconsultants.com",
  social: [
    { label: "LinkedIn", href: "https://www.linkedin.com/company/dupro-consultants-private-limited/about/" },
    { label: "Facebook", href: "https://www.facebook.com/Dupro-Consultants-Pvt-Ltd-232399990158246/" },
  ],
  url: "https://duproconsultants.com",
};

export const nav = [
  { label: "Studio", href: "#about" },
  { label: "Services", href: "#services" },
  { label: "Projects", href: "#projects" },
  { label: "Process", href: "#process" },
  { label: "Contact", href: "#enquiry" },
];

export const intro = {
  roles: ["Architects", "Interior designers", "Town planners", "Turnkey operators"],
  lead:
    "Dupro Consultants Private Limited is renowned as one of the foremost service providers in the industry — offering Architectural Services, Master Planning, Interior Design and Project Management, alongside M&E (HVAC) consultancy, Data Centre Design, Seismic Design, Energy Audit and Building Design.",
  goals:
    "A complete service company with a dedicated focus on excellence, supported by in-house Architects, Civil, Mechanical and Electrical Engineers and an Interior Project Team. Our focus is quality within planned budgets — improving cost efficiency and accelerating delivery to generate value for money for our clients.",
  vision:
    "To excel as a leading Turnkey Service provider globally by transforming spaces based on the Architects' and Clients' requirements.",
  mission: "To provide quality, safety and value engineering to our clients.",
  competency:
    "Turnkey projects for Corporate, IT/ITES companies, Residential Buildings, Educational Institutions, Manufacturing Industries and the Hospitality sector.",
  pillars: [
    {
      title: "People",
      body: "A strong, qualified and experienced in-house team working seamlessly alongside equally dedicated outsourced teams to deliver the right quality end product.",
    },
    {
      title: "Processes",
      body: "Well-defined processes ensure efficient project management, cost-effective supply-chain management and quality checks at every stage of execution.",
    },
    {
      title: "Quality is never an option",
      body: "Attention to every aspect of a project before execution begins, and an elaborate but efficient tracking process, let us achieve quality naturally.",
    },
    {
      title: "Professionalism",
      body: "Our work ethic rests on three pillars — respect for all, nurturing relationships, and absolute reliability.",
    },
  ],
  leadership: [
    { name: "Visagan CN", role: "Managing Director" },
    { name: "Mahalakshmi Visagan", role: "Chief Executive Officer" },
  ],
};

export type Service = {
  id: string;
  title: string;
  summary: string;
  detail: string;
  scope: string[];
  image?: { src: string; alt: string; credit: string };
};

export const services: Service[] = [
  {
    id: "turnkey",
    title: "Turnkey Interiors",
    summary: "Total end-to-end interior solutions for companies across industries — one point of contact, one point of ownership.",
    detail:
      "We take the keys from the client and, after completion, hand the keys back. Combining the entire gamut of interior works under one turnkey contractor's ownership leads to an optimised end product — high quality, cost-efficient and delivered on time.",
    scope: ["Interiors", "HVAC", "Mechanical & Electrical", "Networking", "Access control", "CCTV", "Fire alarm & fire fighting"],
    image: { src: "/images/projects/trimble2.jpg", alt: "Trimble reception with timber canopy and illuminated globe display", credit: "Trimble" },
  },
  {
    id: "architecture",
    title: "Architecture & Master Planning",
    summary: "Architect, interior designer and town planner under one roof — from master plan to building design.",
    detail:
      "Our architectural practice covers Architectural Services, Master Planning and Building Design, working hand-in-hand with our interior and engineering teams so that every space is planned as a whole.",
    scope: ["Architectural services", "Master planning", "Building design", "Town planning"],
    image: { src: "/images/projects/trimble8.jpg", alt: "Multi-storey atrium with skylight and glass balustrades", credit: "Trimble" },
  },
  {
    id: "interiors",
    title: "Interior Design",
    summary: "Workspaces that make a valuable difference to the corporate world — modern, sophisticated, considered.",
    detail:
      "Site inspection, space planning, selection of the right interior décor items, layout design and final implementation — each handled by professionals who understand every aspect of the client's requirements.",
    scope: ["Site inspection", "Space planning", "Décor selection", "Layout design", "Implementation"],
    image: { src: "/images/projects/trimble28.jpg", alt: "Circular lime-green collaboration pod beside full-height glazing", credit: "Trimble" },
  },
  {
    id: "engineering",
    title: "M&E Engineering",
    summary: "Mechanical, electrical and HVAC consultancy — capable of creating LEED-certified facilities.",
    detail:
      "Domain expertise in M&E (Mechanical & Electrical) and HVAC service consultancy, Data Centre Design, Seismic Design Services and Energy Audit — rendered to each client's exact specifications.",
    scope: ["HVAC consultancy", "Data centre design", "Seismic design", "Energy audit", "LEED-capable facilities"],
    image: { src: "/images/projects/trimble32.jpg", alt: "Office floor with exposed triangulated ceiling grid and lighting", credit: "Trimble" },
  },
  {
    id: "pm",
    title: "Project Management",
    summary: "Process-driven delivery with a large vendor base and empowered in-house teams.",
    detail:
      "Elaborate but efficient project tracking, cost-effective supply-chain management and quality checks at every stage — while adhering to industry norms and HSE standards without compromising on safety.",
    scope: ["Project tracking", "Supply-chain management", "Quality control", "HSE compliance"],
    image: { src: "/images/slide-3.jpg", alt: "Open-plan workfloor with rows of workstations and patterned carpet", credit: "Dupro" },
  },
  {
    id: "residential",
    title: "Residential Sector",
    summary: "Our residential sector takes care of the entire requirements of residential buildings.",
    detail:
      "From builder-segment developments to club houses, we bring the same turnkey discipline to residential work — with clients including Ozone Builders, Bhartiya City and Urbannac Projects in Bangalore, and XS Real in Chennai.",
    scope: ["Residential buildings", "Builder segment", "Club houses"],
  },
];

export type Project = {
  id: string;
  client: string;
  sector: string;
  location?: string;
  cover: string;
  gallery: string[];
  alt: string;
};

const p = (n: string) => `/images/projects/${n}.jpg`;

export const projects: Project[] = [
  {
    id: "trimble",
    client: "Trimble",
    sector: "IT & ITES · Corporate office",
    cover: p("trimble1"),
    alt: "Trimble reception with white marble floor and illuminated brand wall",
    gallery: [
      "trimble1", "trimble10", "trimble43", "trimble15", "trimble17", "trimble2", "trimble11", "trimble28",
      "trimble33", "trimble25", "trimble40", "trimble27", "trimble46", "trimble49", "trimble55", "trimble59",
    ].map(p),
  },
  {
    id: "dreamworks",
    client: "DreamWorks",
    sector: "IT & ITES",
    cover: p("dw1"),
    alt: "DreamWorks reception with vertical timber fins and warm lighting",
    gallery: ["dw1", "dw3"].map(p),
  },
  {
    id: "kpmg",
    client: "KPMG",
    sector: "Corporate office",
    cover: p("kpmg1"),
    alt: "KPMG reception with hexagonal light ceiling reflected in a glossy floor",
    gallery: ["kpmg1", "kpmg2", "kpmg3", "kpmg4", "kpmg5"].map(p),
  },
  {
    id: "siemens",
    client: "Siemens",
    sector: "IT & ITES · Corporate office",
    cover: p("siemens1"),
    alt: "Siemens reception with timber panelling and stone flooring",
    gallery: ["siemens1", "siemens2", "siemens3", "siemens4", "siemens5"].map(p),
  },
  {
    id: "deutsche",
    client: "Deutsche Bank",
    sector: "Financial sector",
    cover: p("db1"),
    alt: "Deutsche Bank banking hall in white with blue brand accents",
    gallery: ["db1", "db2"].map(p),
  },
  {
    id: "sterling",
    client: "Sterling Resorts",
    sector: "Hospitality",
    location: "Kodaikanal · Munnar · Ooty",
    cover: p("sterling1"),
    alt: "Sterling Resorts café with brass pendant lights and teal seating",
    gallery: ["sterling1"].map(p),
  },
  {
    id: "ge",
    client: "GE",
    sector: "Workplace interiors",
    cover: p("ge2"),
    alt: "GE corridor with a jet-engine display and polished floor",
    gallery: ["ge1", "ge2", "ge3"].map(p),
  },
];

export const process = [
  {
    step: "Concept",
    body: "Every project begins with site inspection and a close reading of the architect's and client's requirements — before a single line is drawn.",
    image: { src: p("trimble3"), alt: "Rendered concept of a boardroom with timber walls" },
  },
  {
    step: "Planning",
    body: "Space planning, layout design and the selection of the right interior items — fixed against planned budgets and fast-track timelines.",
    image: { src: p("trimble2"), alt: "Rendered reception design with timber canopy" },
  },
  {
    step: "Engineering",
    body: "In-house architects, civil, mechanical and electrical engineers resolve HVAC, M&E, fire and seismic design so execution starts with certainty.",
    image: { src: p("trimble32"), alt: "Exposed ceiling grid with integrated services" },
  },
  {
    step: "Construction",
    body: "Process-driven execution with cost-effective supply-chain management, HSE standards and quality checks at every stage.",
    image: { src: p("trimble23"), alt: "Open office floor during fit-out" },
  },
  {
    step: "Completion",
    body: "We took the keys from you. We hand them back — on time, within budget, and ready to occupy.",
    image: { src: p("trimble25"), alt: "Completed open-plan office with circular light fixture" },
  },
];

export const stats = [
  { value: 900, suffix: "+", label: "Infrastructures implemented", },
  { value: 12, suffix: " yrs", label: "Span of repeat orders from our client base", note: "" },
  { value: 10, suffix: "", label: "Sectors served", note: "From IT parks to resorts, schools and pharma" },
  { value: 35, suffix: "", label: "Branches delivered for Muthoot FinCorp in Tamil Nadu", note: "" },
];

export const testimonial = {
  quote:
    "Dupro Consultants quickly understood our requirements and the commercial drives of our business and came up with a very cost effective but intelligent design for our development facility and delivered the same to our entire satisfaction within the timelines and budgets.",
  name: "M. Sudharshan",
  org: "Trimble Information Technologies India Pvt Ltd.",
};

/** Client logos from the reference site (client-9 is a broken asset there, so it is skipped). */
export const clientLogos = [
  { src: "/images/clients/client-5.png", name: "Trimble" },
  { src: "/images/clients/client-2.png", name: "Siemens" },
  { src: "/images/clients/client-1.png", name: "KPMG" },
  { src: "/images/clients/client-3.png", name: "Deutsche Bank" },
  { src: "/images/clients/client-13.png", name: "DreamWorks" },
  { src: "/images/clients/client-14.png", name: "Technicolor" },
  { src: "/images/clients/client-11.png", name: "Wipro" },
  { src: "/images/clients/client-6.png", name: "Sterling Resorts" },
  { src: "/images/clients/client-7.png", name: "Muthoot Finance" },
  { src: "/images/clients/client-19.png", name: "Quintiles" },
  { src: "/images/clients/client-15.png", name: "ICON" },
  { src: "/images/clients/client-4.png", name: "International Tech Park Bangalore" },
  { src: "/images/clients/client-20.png", name: "Bhartiya City" },
  { src: "/images/clients/client-8.png", name: "Craftsman Automation" },
  { src: "/images/clients/client-18.png", name: "Williams Lea" },
  { src: "/images/clients/client-10.jpg", name: "Logica" },
  { src: "/images/clients/client-16.png", name: "Mipalloy" },
  { src: "/images/clients/client-22.png", name: "Ozone Group" },
  { src: "/images/clients/client-12.png", name: "Soliton" },
  { src: "/images/clients/client-17.png", name: "Peps Industries" },
];

export const projectTypes = [
  "Turnkey interiors",
  "Architecture & master planning",
  "Interior design",
  "M&E / HVAC engineering",
  "Project management",
  "Residential",
  "Something else",
];
