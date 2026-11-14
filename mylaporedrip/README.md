# Mylapore DRIP

Sends the F2F Mylapore message to leads carrying the **`F2F - Mylapore`** Bigin tag.

One tag, one template, sent immediately — built exactly like [`../workoutdrip`](../workoutdrip/README.md).
The same Zoho Flow that feeds every other campaign fires on each tag change and sends **all** of
the contact's tags; this campaign asks only "is `F2F - Mylapore` still on this contact?" and enrols,
holds or cancels accordingly.

## What it sends

`MYLAPORE_DRIP_TEMPLATE_1=f2f_brouvher` — approved on WATI, marketing category. It announces the
face-to-face hybrid CA Inter (Sep 2027) regular batch at Mylapore, Chennai, starting 2026-12-16,
with the brochure as the template's header (stored on WATI, so the app sends no media of its own).

It declares **no** variables, so `MYLAPORE_DRIP_TEMPLATE_PARAMS_1=none`. Leaving it blank would
default to sending `name`, and a variable the template does not declare gets the message rejected.

## Trigger matching

Whole-tag and case-insensitive: `F2F - Mylapore` matches `f2f - mylapore`, but not `F2F-Mylapore`
or `F2F Mylapore`. Add any other spelling comma-joined to `MYLAPORE_DRIP_TRIGGER_TAGS`. `CWOS`
anywhere stops the chase.

## Environment

```
MYLAPORE_DRIP_ENABLED=true
MYLAPORE_DRIP_TRIGGER_TAGS=F2F - Mylapore
MYLAPORE_DRIP_STOP_TAGS=CWOS
MYLAPORE_DRIP_STEP_OFFSETS=0
MYLAPORE_DRIP_TEMPLATE_1=f2f_brouvher
MYLAPORE_DRIP_TEMPLATE_PARAMS_1=none
MYLAPORE_DRIP_QUIET_START_IST=0
MYLAPORE_DRIP_QUIET_END_IST=0
```

Every other key mirrors the NR ones with this prefix; see
[`../intermediatedrip/README.md`](../intermediatedrip/README.md).

## Install

```bash
node dripcore/ensure-indexes.mjs mylapore_drip mylapore
```

No cron line — delivery is the webhook itself. `/api/cron/mylapore-drip` is the manual recovery
tool, and `/api/cron/drip-deliveries` covers it like every other campaign.

## Reporting

None here, by design. Writes the `mylapore_drip` collection; dashboards over it are built in
**Followup_dashboard**.
