import chalk from "chalk";
import ora from "ora";

export function success(msg: string): void {
  console.log(chalk.green(`✔ ${msg}`));
}

export function error(msg: string): void {
  console.error(chalk.red(`✖ ${msg}`));
}

export function warn(msg: string): void {
  console.log(chalk.yellow(`⚠ ${msg}`));
}

export function info(msg: string): void {
  console.log(chalk.cyan(`ℹ ${msg}`));
}

export async function withSpinner<T>(
  text: string,
  fn: () => Promise<T>,
): Promise<T> {
  const spinner = ora(text).start();
  try {
    const result = await fn();
    spinner.succeed();
    return result;
  } catch (err) {
    spinner.fail();
    throw err;
  }
}
