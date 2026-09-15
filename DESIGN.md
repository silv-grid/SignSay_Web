---
name: SignSay
description: A calm Filipino Sign Language study interface preserving the original green-and-yellow identity.
---

## Overview

The interface is a personal learning tool: find a demonstration, practise it, then understand the feedback. Preserve the existing logo, photographic hand signs, videos and rounded app frame. Reference browsing is available without a recognition service. Motion communicates state; it must not imply that a service is working.

## Colors

Mint surrounds the white app surface. Green identifies learning actions; amber identifies guidance and recoverable warnings. Dark charcoal belongs to camera and demonstration areas. The original primary token is green (#16a34a), with darker green (#166534) for readable links and focus. New solid action surfaces use dark green rather than unrelated purple gradients. Error messages include text, not color alone.

## Typography

Use locally bundled Geist Variable for interface text and Geist Mono only where genuinely useful. Reference descriptions use comfortable base-size text and relaxed leading. Titles are short and sentence case; long sign names wrap. Small metadata must not carry instructions or errors alone.

## Layout

The existing app card grows to a maximum width of 960px and sits inside a mint surround on wider screens. Phone layouts fill the viewport. The reference library puts search and category controls before the selected demonstration, with a two-column selector/viewer arrangement when space allows. Preserve usable layouts at 320px and browser zoom.

## Elevation & Depth

Retain the rounded card structure but avoid decorative glows, mesh backgrounds and perpetual floating elements. Use borders to group data and restrained elevation for actual layered surfaces. The onboarding dialog uses the browser top layer and keeps keyboard focus inside.

## Shapes

Rounded controls and panels reflect the original friendly visual language. Camera imagery uses a dark contained rectangle without cropping hand positions. Buttons have generous target sizes; visible focus stays outside the control boundary.

## Components

- Lesson roadmap: progress and availability derive from local data.
- Reference library: searchable original media, selected-sign state, clear empty results and no automatic video playback.
- Practice panel: explicit camera permission/error, bounded capture and ungraded service failure.
- Result panel: predicted label and match are separate; wrong labels never appear as successful scores.
- Storage notice: explains temporary changes and offers retry or confirmed damaged-data reset.
- Profile: local completion records and a confirmed reset, with no fake account logout.
- Dashboard previews: visible sample-data explanation and disabled unimplemented actions.

## Do's and Don'ts

Keep original source media and notices. Never invent learner activity, model readiness, grades or accreditation. Respect reduced-motion preferences and browser zoom. Keep recognizer credentials server-side and frames out of persistent browser storage. Use actual running-app screenshots in the README. Preserve authored visual choices; improvements should make study clearer, not replace the project with a generic marketing template.
