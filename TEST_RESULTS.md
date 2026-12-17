# Test results

These results were recorded against the local frontend, backend, and PostgreSQL database. API tests and browser tests are identified separately. They do not verify deployment or the remote database.

| Test | Method | Actual result | Status |
| --- | --- | --- | --- |
| Title listing | Browser and API | Real movie and TV data appeared. The first two listing pages each contained eight titles. | Pass |
| Pagination | Browser | Next and Previous displayed different pages and returned to the first page. | Pass |
| Top Rated | API | The returned movie and TV results had the expected types and were sorted by descending average rating. | Pass |
| Trending | Local database and API | An empty result was returned before a test rating; the rated title appeared after the rating was created. | Pass |
| Missing poster | Browser | Titles without an available poster displayed “No poster available”. | Pass |
| Title details | Browser | A title card opened its detail page with real title data. | Pass |
| Trailer playback | Browser | The first trailer played and automatically advanced to the second. | Pass |
| Responsive layout | Browser | Homepage and forms were inspected at 375 px; no page-level horizontal overflow was observed at 375 px or 768 px. | Pass |
| Registration and authentication | API | Valid registration, duplicate username, empty fields, short password, incorrect password, JWT login, protected profile and authenticated profile were checked. | Pass |
| Login navigation and logout | Browser | Login remained active when navigating between profile and homepage; signing out returned to the login form. | Pass |
| Automated backend tests | Test runner | 26 Vitest tests, 8 rating tests and 5 Top Rated tests passed. | Pass |
| Frontend build and lint | npm scripts | Build and lint passed. | Pass |

Temporary test accounts were deleted after testing. Trailer wraparound from the last video and the exclusion of ratings older than seven days were not tested. Login persistence after a full browser reload was not tested. The `broken_poster_links.txt` source was unavailable, so no poster URLs were changed in the database.
