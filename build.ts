/**
 * Zuke build for the Klyro website: an Astro site whose docs and reference are
 * read from Klyro's own repository on every build.
 *
 *   ./zuke            # run the default target (build)
 *   ./zuke build      # install, sync from Klyro, type-check, build, check links
 *   ./zuke dev        # sync, then start the Astro dev server
 *   ./zuke --list     # list every target
 *
 * Set KLYRO_DIR to a local Klyro checkout to build the docs from that.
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

  sync = target()
    .description("Write the docs and the reference from Klyro's repository into src/generated/.")
    .dependsOn(this.install)
    .executes(async () => {
      await NodeTasks.run((s) => s.script("scripts/sync.mjs"));
    });

  check = target()
    .description("Type-check the Astro project.")
    .dependsOn(this.sync)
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
    .dependsOn(this.sync)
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
