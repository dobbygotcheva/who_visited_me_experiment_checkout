# How to Understand the Results

## What You're Actually Seeing

The script **does not** get a real “who viewed my profile” list from Facebook. Facebook does not provide that.  
Instead, it **scans the saved HTML** of the page and collects **every user ID** that appears in the page data (posts, comments, suggestions, ads, etc.). So the list is **not** a list of profile visitors.

---

## Understanding `extracted_data_enhanced.json`

### Top-level fields

| Field | Meaning |
|-------|--------|
| **`timestamp`** | When you ran the script (e.g. `"2026-02-05T15:59:40.401Z"`). |
| **`status`** | `3` = script ran and found some IDs. `1` = no IDs found. |
| **`substatus`** | `4` = “has data” (some IDs were extracted). `1` = no data. |
| **`numberrows`** | How many entries are in the list (e.g. `27`). |
| **`visitors`** | All the extracted entries (see below). |
| **`uniqueProfileIds`** | List of unique Facebook user IDs found in the page. |
| **`summary`** | Short stats: total profiles, how many have names/pictures. |

### What each “visitor” entry is

For each number `1`, `2`, … up to `numberrows` you have a set of fields:

| Field | Example | What it means |
|-------|--------|----------------|
| **`ident1`**, **`ident2`**, … | `"100000010668271"` | Facebook user ID. You can open the profile with: `https://www.facebook.com/profile.php?id=IDENT` |
| **`name1`**, **`name2`**, … | `"Unknown"` or a real name | Name only if it was found in the same HTML next to that ID. Often `"Unknown"`. |
| **`picurl1`**, **`picurl2`**, … | `""` or a URL | Profile picture URL if found in the HTML. Often empty. |
| **`correctdate1`**, **`correcttime1`**, … | e.g. `"5.02.2026 г."`, `"17:59:40 ч."` | **When you ran the script** (your PC date/time). **Not** when someone “visited” your profile. |

So:

- **`ident`** = a user ID that appeared somewhere in the page.
- **`name`** = name for that ID only if it was in the same page data.
- **`correctdate` / `correcttime`** = extraction time, **not** visit time.

---

## How to Interpret the Numbers

### 1. **`"Unknown"` for almost all names**

- The HTML we can read usually doesn’t contain the name next to each ID.
- So **`"Unknown"` is normal**. It does **not** mean “this person visited you” or “this person didn’t visit you”; it only means “we have an ID but no name in the HTML.”

### 2. **The one name you see (e.g. your profile)**

- If you see **one** name that you recognize (often your **own** profile, e.g. `"Meinvorname Zweitervorname Kotainteresuvameinennachnamen"` with ID `61581620580113`), that’s because **your** profile data is heavily present on the page.
- So: **having your own ID/name in the list is expected.** It does **not** mean you “visited yourself”; it just means your profile was in the page data.

### 3. **What the other IDs are**

Those IDs are **any** user references that appear in the page’s data, for example:

- People who commented or reacted.
- People in “People you may know” or suggestions.
- People in ads or in shared content.
- Internal/technical IDs (some long numbers might not be real profiles).

So:

- **They are not a list of “people who viewed my profile”.**
- They are “user IDs that showed up in the HTML of this page.”

### 4. **`summary`**

- **`totalProfiles`**: Count of unique user IDs found.
- **`visitorsWithNames`**: How many of those had a name in the HTML (often 1 = you).
- **`visitorsWithPictures`**: How many had a picture URL in the HTML (often 0).

---

## What the results are NOT

- **Not** “who viewed my profile” – Facebook doesn’t give that.
- **Not** “visit time” – the date/time is when you ran the script.
- **Not** “only people who interacted with me” – it’s a mix of everyone whose ID appears in the page.

---

## What you CAN do with the results

1. **Open a profile**:  
   `https://www.facebook.com/profile.php?id=IDENT`  
   (replace `IDENT` with e.g. `100000010668271`).

2. **See who we could identify**:  
   Look for entries where `name` is not `"Unknown"` (often only your own).

3. **Understand the scope**:  
   Use `numberrows` and `summary.totalProfiles` to see how many IDs were found in that page.

---

## Short summary

| Question | Answer |
|----------|--------|
| Are these “profile visitors”? | **No.** They are user IDs found anywhere in the page HTML. |
| Why are most names “Unknown”? | Names are rarely in the HTML next to IDs; the script only shows what it finds. |
| What does the date/time mean? | **When you ran the script**, not when someone visited. |
| Why is my name in the list? | Your profile data is on the page; that’s expected. |
| Can I trust this as “who viewed me”? | **No.** Use it only as “IDs that appeared in this page’s data.” |

Use this file as a reference whenever you look at `extracted_data_enhanced.json` or any similar output from the script.
