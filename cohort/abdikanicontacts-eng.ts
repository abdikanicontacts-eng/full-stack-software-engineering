
interface CohortMember {
  name: string;
  location: string;
  goals: string[];
  githubUrl?: string;
}

const member: CohortMember = {
  name: "Abdikani Mohamed Abdille",
  location: "Kenya",
  goals: [
    "Learn TypeScript",
    "Become a Full Stack Software Engineer",
    "Build real-world applications"
  ],
  githubUrl: "https://github.com/abdikanicontacts-eng"
};

function introduce(member: CohortMember): string {
  return `Hello! My name is ${member.name}, I am from ${member.location}. My goals are to ${member.goals.join(", ")}.`;
}

console.log(introduce(member));
