# SDSU-Class-Cart-Visualizer

# Aztec Schedule Sync

Aztec Schedule Sync is a Chrome extension that helps SDSU students view class information and quickly open the correct Rate My Professors page for their instructor.


# Group Members
- Finja Bruenen
- Poulina Reipolska
- Tarran Thomas
- Matthew Verhagen


## Features

- Reads classes and professor names from the SDSU shopping cart
- Searches Rate My Professors automatically
- Opens the direct professor profile when a match is found


## Main Files

- `content.js` — scrapes class and professor information from SDSU
- `background.js` — searches and matches professors on Rate My Professors
- `popup.js` — displays class information and RMP links
- `popup.html` — popup layout
- `style.css` — popup styling
- `manifest.json` — Chrome extension configuration and permissions


## How It Works

The extension gets the professor name from the SDSU page, searches Rate My Professors for that professor at SDSU, and links directly to the matching profile when possible. If no safe match is found, it provides the Rate My Professors search page instead.


## How to Install

1. Download or clone the repository.
2. Open Chrome and go to `chrome://extensions`.
3. Turn on **Developer mode**.
4. Click **Load unpacked**.
5. Select the project folder.
6. Sign in to my.SDSU and open **My Class Schedule** to load your enrolled classes.
7. Open your **Shopping Cart** in the same browser tab and click the extension icon.
8. Review the classes in the popup. The conflict-checking feature is intended to
   warn you when a cart class overlaps an enrolled class. Meeting times that are
   TBA or cannot be read cannot be reliably checked are also warned.

- If you work on branches and need to test things, you should go to the chrome://extensions again and relaod the extension to make sure it is updated. After that you also need to reopen the sdsu website (reload is not enough).

- No changes were made to README when received. The setup process is simple and direct. 


## How to run the tests

1. Install Node.js 24 (includes npm).
2. Open a terminal in the repository root, beside `package.json`.
3. Run `npm test` to run every JavaScript test in `tests/`, including the original Part 6 test and the Issue #76 regression tests.

# How to run the new feature
1. Open my.SDSU and sign in.
2. Navigate to Manage Classes → View My Classes.
3. Select Show Enrolled Classes and confirm that your enrolled courses are visible.
4. In the same browser tab, click the Aztec Schedule Sync extension once. This loads and saves the enrolled-class schedules.
5. Navigate to the Shopping Cart page without changing browser tabs.
6. Refresh the Shopping Cart page.
7. Click the Aztec Schedule Sync extension again.
8. Review the course cards in the popup:
   - A red warning appears when a shopping-cart class conflicts with an enrolled class.
   - Classes with TBA meeting times display a message explaining that the schedule cannot be fully checked.
   - Classes without conflicts display normally.
   
## Bugs/Improvements

- Sometimes when only the first initial of the professor is provided on the sdsu page, the search will fail in Rate My Professor.
- The extension only works for shopping cart not class search.

# Note

- All the classes in the src folder are stub classes that we chose not to use
