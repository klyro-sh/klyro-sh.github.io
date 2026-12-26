/**
 * Zuke build for the Klyro website, an Astro site. Its docs and reference are
 * files klyro-sh/klyro writes into src/generated/ through a pull request.
 *
 *   ./zuke            # run the default target (build)
 *   ./zuke build      # install, type-check, build, check links
 *   ./zuke dev        # start the Astro dev server
 *   ./zuke --list     # list every target
 */
import { AstroTasks } from "@zuke/astro";
import { Build, FileTasks, run, target } from "@zuke/core";
import { NodeTasks } from "@zuke/node";
import { NpmTasks } from "@zuke/npm";

class SiteBuild extends Build {
  clean = target()
    .description("Remove the previous build output (dist/).")
    .executes(async () => {
      await FileTasks.remove("dist", { recursive: true });
    });

  install = target()
    .description("Clean-install Node dependencies from the lockfile.")
    .executes(async () => {
      await NpmTasks.ci();
    });

  check = target()
    .description("Type-check the Astro project.")
    .dependsOn(this.install)
    .executes(async () => {
      await AstroTasks.check();
    });

  build = target()
    .description("Build the static site into dist/ and check its links.")
    .dependsOn(this.clean, this.check)
    .executes(async () => {
      await AstroTasks.build();
      await NodeTasks.run((s) => s.script("scripts/check-links.mjs"));
    });

  preview = target()
    .description("Serve the built site locally for a final look.")
    .dependsOn(this.build)
    .executes(async () => {
      await AstroTasks.preview();
    });

  dev = target()
    .description("Start the Astro dev server with hot reload.")
    .dependsOn(this.install)
    .executes(async () => {
      await AstroTasks.dev();
    });

  // The default target runs when no target name is passed to `./zuke`.
  default = target()
    .description("Default: build the site.")
    .dependsOn(this.build)
    .executes(() => {});
}

await run(SiteBuild);
