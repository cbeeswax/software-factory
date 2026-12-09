# How it learns

The factory keeps a record of its own mistakes and feeds them back into later jobs.

Separately, `job.sloppyWork` counts each time a code check caught an agent handing on sloppy work (a repeated spec check, a build note citing a file that is not committed); `job.mjs stats` reports it per stage, pooled and per month of job creation. A finished job with any sloppy work goes to retro even when it made no mistakes, and the retro reads it by kind and stage.

1. **Every failure is recorded as it happens.** A failed gate, a failed review, a gap the spec check found, a correction or answer from a human: the job script writes each one into the job's record. No agent has to remember to report it.
2. **A job that made mistakes or handed on sloppy work is not finished until it has been learned from.** After it merges or is rejected, it waits; once `memory.retroBatch` such jobs are waiting (10 by default), or when you run `/factory learn`, one retro agent reads them together, finds the causes, and decides for each mistake and each kind of sloppy work whether it is a one-off, something new worth remembering, or something the factory already knew and did anyway. A cause seen in two or more jobs of the batch is worth remembering.
3. **Lessons are stored in the repository.** `factory/memory/lessons.json` holds them, each tagged with the agents it is for and the kinds of job and areas of code it applies to. `factory/LESSONS.md` is the readable view. Commit both and the whole team's factory shares one memory.
4. **The next job is briefed with the lessons that apply to it.** A lesson about migrations reaches the builder of the next job that touches data, and does not clutter a CSS change. Each stage gets its own copy of the brief with only its skills and the lessons for it and for everyone, so a reviewer never reads the builder's lessons; the approver and decompose read the full brief.

   `plan.skills` keys that are not stage names appear only in the full brief. Lessons that match more of the job's areas of code come first, then the most-repeated, then the most recent; a lesson tagged with no area ranks as one that matches one area.
5. **A lesson that keeps recurring becomes a check.** When the same mistake happens three times despite the lesson, it waits for a check: the factory files a ticket with a drafted check (once the retro's jobs are marked learned) (a `slop.rules` entry, a `spec-done` reader or a gate check), and until someone records the check with `node factory/bin/job.mjs lesson landed`, every job whose brief carries the lesson must answer it in its spec check. Closing the ticket without a check leaves the lesson waiting: record an existing check with `lesson landed`, or retire the advice with `lesson remove`.

You can teach it directly too: `/factory lessons` lists what it knows, and `node factory/bin/job.mjs lesson add --text "..." --agents builder` adds one.
