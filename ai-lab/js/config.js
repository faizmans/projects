/* ===================================================================
   CONFIG: all the words, numbers and icons you are likely to edit.
   Change text here. You should not need to touch the other JS files.
   =================================================================== */

/* Your WhatsApp number for admissions. Country code first, no + or spaces. */
const SITE = { whatsapp: "919773423956" };

/* Weeks, projects and class counts for each batch ("junior" = Classes 5-8, "senior" = Classes 9-12) */
const data={
 junior:{classes:[5,6,7,8],facts:"Classes 5–8: 45 minutes, Saturday and Sunday, morning or evening batch, 10–15 students, 16 classes in all.",
  weeks:[["Meet AI"],["How computers learn"],["Computers that see"],["Listening and talking"],["AI in study"],["Create"],["Stay safe"],["My AI idea"]],
  projects:[["A four-box comic","Their own hero and story, drawn by hand."],["An AI helper poster","An idea that solves a problem at home or school."],["A trained model","Show the computer a pencil and an eraser until it can tell them apart."]]},
 senior:{classes:[9,10,11,12],facts:"Classes 9–12: 60 minutes, Saturday and Sunday, morning or evening batch, 10–20 students, 16 classes in all.",
  weeks:[["AI all around"],["How machines learn"],["See and hear"],["Talking to AI"],["Study and daily life"],["Create with AI"],["Safe and fair"],["Real project"]],
  projects:[["A waste sorter","Teach a model to tell dry waste from wet waste."],["A study quiz","Questions for one chapter, checked for mistakes."],["A leaf checker","Try to spot a sick leaf, and learn where it fails."]]}};
const stepNames=["Ask","Learn","Do","Share"],stepText=["A real-life question gets everyone guessing.","The teacher explains one idea in simple words.","Your child tries it. This is the biggest part of the class.","Students show what they found and explain it."],tone=["#e85d04","#7b93d6","#e8ad00","#2f9e77"];
const topics={"junior": ["Where is the hidden AI?", "Smart or just obedient?", "The secret rule game", "I taught a computer", "Can a computer see?", "Be the robot’s eyes", "Can your phone understand Gujarati?", "Say it right or get a crooked house", "Believe it or check it?", "Quiz boss battle", "A story with a twist", "From idea to comic", "Real or fake?", "Secrets stay secret", "My AI invention", "Demo Day: show your idea"], "senior": ["Spot the hidden AI", "Smart, or just following rules?", "How a machine learns from you", "Train it, then break it", "How computers see", "Can machines hear Gujarati?", "The next-word machine", "Prompt like a pro", "AI as your study partner", "AI for real-life tasks", "Create without copying", "Slides you can trust", "Real or fake?", "Your data, your rules", "Build your own AI project", "Demo Day"]};
const habits=[
 ["“The app said it, so it’s true.”","Checks answers in a textbook or trusted source."],
 ["“That video looks real.”","Stops, asks who made it, and checks before sharing."],
 ["“Just give me the answer.”","Asks for an explanation, then tries it alone."],
 ["“I’ll type in my details.”","Knows what must stay private."],
 ["“I only watch and scroll.”","Makes something: a comic, a poster or a project."],
 ["“I don’t know how it works.”","Explains how a machine learns from examples."]];
const things=[
 ["Face unlock",1,"M18 6h28v52H18zM26 24h2M37 24h2M26 36q6 6 12 0"],
 ["Ceiling fan",0,"M32 6v18M27 29a5 5 0 1 0 10 0a5 5 0 1 0-10 0M28 31L6 40l3 8 22-13M36 31l22 9-3 8-22-13M30 24l-4-14h12l-4 14"],
 ["Video suggestions",1,"M8 14h48v32H8zM27 22l14 8-14 8zM22 54h20"],
 ["Calculator",0,"M16 6h32v52H16zM22 12h20v10H22zM24 32h2M32 32h2M40 32h2M24 42h2M32 42h2M40 42h2M24 50h18"],
 ["Maps traffic",1,"M8 14l16-6 16 6 16-6v42l-16 6-16-6-16 6zM24 8v42M40 14v42M14 40q14-18 36-14"],
 ["Voice assistant",1,"M24 16a8 8 0 0 1 16 0v14a8 8 0 0 1-16 0zM16 30a16 16 0 0 0 32 0M32 46v12M22 58h20"]];
const screen=[["Next video for you",2,"It studies what was watched, then guesses what will keep you watching."],["Phone unlocks",0,"It compares the face with a saved pattern of that face."],["The next word appears",5,"It predicts from patterns. It does not know if the sentence is true."]];
const places=[["why","Why AI matters"],["try","Teach the computer"],["course","The 8-week course"],["join","Admission"]];
/* Edit these three lines with the teacher's own details */
/* Teacher's details. Each of "experience", "note" and "inClass" can be one text for both batches,
   or separate texts: { junior: "Classes 5-8 text", senior: "Classes 9-12 text" }. */
const teacher = {
  name: "Professor Faiz",
  experience: "Software engineer. He builds real software, so your child learns AI through real examples, not only textbook ones.",
  note: "AI is already part of the apps your child uses. I want children to understand how it works, ask questions and check what it says, so they use it with confidence.",
  inClass: {
    junior: [
      "For Classes 5 to 8, I run the AI tools myself.",
      "We check what AI says before we believe it.",
      "You are invited to the final class."
    ],
    senior: [
      "For Classes 9 to 12, students try the tools themselves, in pairs.",
      "Every answer AI gives gets checked before we believe it.",
      "You are invited to Demo Day, the final class."
    ]
  }
};
