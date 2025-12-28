export interface Section {
  id: string;
  title: string;
  description: string;
  backgroundColor: string;
  textColor: string;
}

export const SECTIONS: Section[] = [
  {
    id: "intro",
    title: "Introduction",
    description: "Welcome to the swipe deck experience. Swipe up to explore more sections.",
    backgroundColor: "#f5f5f5",
    textColor: "#000000",
  },
  {
    id: "work",
    title: "Our Work",
    description: "Discover our portfolio of creative projects and case studies.",
    backgroundColor: "#e8e8e8",
    textColor: "#000000",
  },
  {
    id: "services",
    title: "Services",
    description: "Comprehensive solutions tailored to your needs.",
    backgroundColor: "#d4d4d4",
    textColor: "#000000",
  },
  {
    id: "about",
    title: "About Us",
    description: "Learn more about our story, values, and team.",
    backgroundColor: "#c8c8c8",
    textColor: "#000000",
  },
  {
    id: "process",
    title: "Our Process",
    description: "How we turn ideas into exceptional results.",
    backgroundColor: "#bcbcbc",
    textColor: "#000000",
  },
  {
    id: "testimonials",
    title: "Client Stories",
    description: "Hear what our clients have to say about working with us.",
    backgroundColor: "#b0b0b0",
    textColor: "#000000",
  },
  {
    id: "expertise",
    title: "Expertise",
    description: "Deep knowledge across design, development, and strategy.",
    backgroundColor: "#a4a4a4",
    textColor: "#ffffff",
  },
  {
    id: "insights",
    title: "Insights",
    description: "Articles, trends, and perspectives from our team.",
    backgroundColor: "#989898",
    textColor: "#ffffff",
  },
  {
    id: "careers",
    title: "Join Our Team",
    description: "Explore opportunities to grow with a creative team.",
    backgroundColor: "#8c8c8c",
    textColor: "#ffffff",
  },
  {
    id: "contact",
    title: "Get in Touch",
    description: "Let's start a conversation about your next project.",
    backgroundColor: "#808080",
    textColor: "#ffffff",
  },
];

