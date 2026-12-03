import dotenv from "dotenv";

dotenv.config({ path: ".env" });
dotenv.config({ path: ".env.local" });

const context = "DevMind AI uses PostgreSQL.";

const answer =
  "DevMind AI uses PostgreSQL. It also uses MongoDB to store user profiles.";

  async function main() {
  const { detectHallucinations } = await import(
    "./detectHallucinations"
  );

  const result = await detectHallucinations({
    context,
    answer,
  });

  console.log("Hallucination evaluation:", result);
}

main().catch((error) => {
  console.error("Error in main function:", error);
});