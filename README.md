# George H. W. Bush Daily Diary

[Search the public edition](https://therealjameswilson.github.io/george-h-w-bush-daily-diary/) · [Download the closed-system edition](https://github.com/therealjameswilson/george-h-w-bush-daily-diary/releases/tag/v1.0) · [National Archives series 186322](https://catalog.archives.gov/id/186322)

An independent guide to the Presidential Daily Diary and Presidential Daily Backup Materials, White House Office of Appointments and Scheduling Files, George H.W. Bush Presidential Library. The image in the header is an AI-generated illustration. Check the Library scans before quoting or publishing.

## Reading and downloading

The series spans January 20, 1989 through January 20, 1993. Search across 2,936 dated files or browse the [31 additional files](https://therealjameswilson.github.io/george-h-w-bush-daily-diary/related.html). Each file preserves the scan sequence and adds one source sheet. The yellow overlays are a reader feature. They stay out of downloaded PDFs. OCR can miss words, especially in the daily backup files.

[Get the portable reader](https://github.com/therealjameswilson/george-h-w-bush-daily-diary/releases/download/v1.0/George-HW-Bush-Daily-Diary-Closed-System.zip), extract the whole archive and open **index.html**. The internet, Python and ChatGPT are unnecessary for reading. See [instructions](reconstruction/START-HERE.txt), [recovery prompt](reconstruction/CHATGPT-5.4.txt) and [data format](reconstruction/FORMAT.txt). The [standalone PDF collection](https://github.com/therealjameswilson/george-h-w-bush-daily-diary/releases/download/v1.0/George-HW-Bush-PDFs.zip) includes a script-free index. For the full tonal range and archival detail, use the original NARA links or [optional scan archives](https://github.com/therealjameswilson/george-h-w-bush-daily-diary/releases/tag/originals-v1.0).

## Editorial method

The CSV contains one row for every file unit. OA_ID and Folder describe the catalog listing. Cited_OA_ID and Cited_folder identify the material linked by that listing. Check [catalog exceptions](https://therealjameswilson.github.io/george-h-w-bush-daily-diary/exceptions.html) before citing. The series and office follow NARA's description. The FRUS-style notes omit unverified handling and classification information. A marker-only file identifies an empty folder. The reader opens near the first substantive scan and includes the preceding material.

The reading copies use a black-and-white rendering of the public scans. Each appended sheet was checked against its source note. Text and boxes were extracted from the visible pages with Apple Vision. Search ignores case and normalizes punctuation. Folder metadata is searchable separately from the scans. The additional reference files are indexed by title outside the daily search.

## Rebuilding from Git

The main branch holds the reader, diary and related files. The backup-files branch holds supporting PDFs. For an independent rebuild, obtain both branches on a connected machine, then run the following inside the main checkout with Python 3.9 or later. The final command runs entirely offline.

```sh
git fetch origin backup-files
git worktree add --detach ../GHWB-backup origin/backup-files
python3 reconstruction/prepare.py ../GHWB-backup ../GHWB-export
```

The command writes the reader and the plain PDF collection in a new directory. Run `python3 reconstruct.py check` inside the new reader to validate the files. For a transfer, use the release ZIP or copy the entire rebuilt reader. The default GitHub source archive contains just one branch.

PDF.js is distributed under the Apache License 2.0. See [the license](pdfjs-license.txt).
