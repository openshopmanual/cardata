import type { LinkResult } from "../lib/links.ts";
import type { Changes, Content } from "./content.ts";
import type { Submission, Template } from "./forms.ts";

export type Issue = {
  number: number;
  title: string;
  body: string;
  /** Web address of the issue. */
  url: string;
  author: { login: string; id: number };
  labels: string[];
};

/** Everything that touches the network, so tests can stand in for it. */
export type Net = {
  checkLink(url: string): Promise<LinkResult>;
  wayback(url: string): Promise<string | undefined>;
  download(url: string): Promise<Buffer>;
};

export type Ctx = {
  issue: Issue;
  template: Template;
  form: Submission;
  content: Content;
  /** Converters write here; nothing reaches the disk until the importer applies it. */
  changes: Changes;
  net: Net;
  /** YYYY-MM-DD */
  today: string;
};

export type Outcome =
  /** Ready for a pull request: `changes` holds the files. */
  | { kind: "change"; title: string; summary: string[]; review: string[]; closes: boolean }
  /** The contributor needs to fix the issue; each problem says how. */
  | { kind: "needs-info"; problems: string[] }
  /** Valid, but a person has to make this change. */
  | { kind: "maintainer"; reason: string }
  /** Nothing to do (already in the manual, already fixed). */
  | { kind: "close"; reason: string };

export type Converter = (ctx: Ctx) => Promise<Outcome>;

/** Contributors are recorded by GitHub username. */
export const contributorOf = (ctx: Ctx) => ctx.issue.author.login;
