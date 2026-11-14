# FS DRIP

Sends the FS message to leads carrying the **`FS`** Bigin tag.

One tag, one template, sent immediately — built exactly like [`../workoutdrip`](../workoutdrip/README.md).
The same Zoho Flow that feeds every other campaign fires on each tag change and sends **all** of
the contact's tags; this campaign asks only "is `FS` still on this contact?" and enrols, holds or
cancels accordingly.

## What it sends

`FS_DRIP_TEMPLATE_1=fs_broucher` — approved on WATI, marketing category. It pitches the Foundation
for School Students programme (CA by 21, 1:10 small-group tutoring, faculty video lectures, CA
mentorship). The brochure PDF is the template's document header, stored on WATI, so the app sends no
media of its own.

It declares **no variables**, so `FS_DRIP_TEMPLATE_PARAMS_1=none`. Leaving it unset would default to
sending `name`, and sending a variable a template does not declare gets the message rejected. Change
this if the template is ever swapped for one with variables.

## Trigger matching

Whole-tag and case-insensitive: `FS` matches `fs`, and does **not** match `FS - PAID` or any other
tag that merely contains "FS". Add any other spelling comma-joined to `FS_DRIP_TRIGGER_TAGS`. `CWOS`
anywhere stops the chase.

## Environment

```
FS_DRIP_ENABLED=true
FS_DRIP_TRIGGER_TAGS=FS
FS_DRIP_STOP_TAGS=CWOS
FS_DRIP_STEP_OFFSETS=0
FS_DRIP_TEMPLATE_1=fs_broucher
FS_DRIP_TEMPLATE_PARAMS_1=none
FS_DRIP_QUIET_START_IST=0
FS_DRIP_QUIET_END_IST=0
```

Every other key mirrors the NR ones with this prefix; see
[`../intermediatedrip/README.md`](../intermediatedrip/README.md).

## Install

```bash
node dripcore/ensure-indexes.mjs fs_drip fs
```

No cron line — delivery is the webhook itself. `/api/cron/fs-drip` is the manual recovery tool, and
`/api/cron/drip-deliveries` covers it like every other campaign.

## Reporting

None here, by design. Writes the `fs_drip` collection; dashboards over it are built in
**Followup_dashboard**.
