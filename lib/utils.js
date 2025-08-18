
import figlet from "figlet";
import gradient from "gradient-string";
import chalk from "chalk";

export function showBanner() {
  console.clear();
  console.log(
    gradient.pastel.multiline(
      figlet.textSync("Ghost Writer", { font: "ANSI Shadow" })
    )
  );
  console.log(chalk.cyanBright("🎩 Your AI-powered Git & Project Assistant\n"));
}
