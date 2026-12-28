# ELMER

A free study tool for all three US amateur radio (ham) license exams. It's one web page: no account, no ads, no paywall, and it works offline.

An "Elmer" is ham radio slang for the person who helps you get started.

## Use it

Download [`index.html`](index.html) and open it in any browser. That's the whole thing. Once it's on your phone or computer you don't need the internet.

You're free to copy it, host it or hand it to anyone.

## What's in it

- **All the questions:** 1,431 of them, with the 14 official diagrams.
- **Study mode:** new and missed questions come first. A question counts as solid after two right answers in a row.
- **Practice exams:** built like the real thing, with one question from each group and the real passing score.
- **Short lessons:** one for each of the 30 topics, on what it's really about.
- **Your progress:** saved in your own browser and never sent anywhere.

## Which exams it covers

| License | Questions | Exam | To pass | Good for exams |
| --- | --- | --- | --- | --- |
| Technician | 409 | 35 | 26 | July 1, 2026 to June 30, 2030 |
| General | 423 | 35 | 26 | July 1, 2023 to June 30, 2027 |
| Amateur Extra | 599 | 50 | 37 | July 1, 2024 to June 30, 2028 |

**Taking General after June 30, 2027?** A new set of General questions takes over on July 1, 2027, and it isn't in here yet. The page shows a warning once a set of questions is out of date.

The questions include the official corrections through February 2026. Before you test, check [ncvec.org](https://ncvec.org) for anything newer.

## For tinkerers

Everything lives in `index.html`: the questions, the diagrams (stored inside the page), the lessons and the code. There are no libraries and nothing to build.

To check the questions and run a practice exam for each license, run `node --test`.

## Credits

- Questions and diagrams: the [NCVEC](https://ncvec.org) Question Pool Committee, which releases them into the public domain
- Lessons: written for ELMER, so if one disagrees with the FCC rules, go by the rules

ELMER isn't affiliated with the FCC, NCVEC or ARRL.

## License

The code and lessons are MIT. See [LICENSE](LICENSE). The questions and diagrams are public domain.
