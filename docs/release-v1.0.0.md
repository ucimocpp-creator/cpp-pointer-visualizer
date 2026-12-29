# Proposed v1.0.0 release notes

Draft for review. No release date or public deployment is implied.

## Let's Learn C++ · C++ Pointer Visualizer

Explore six guided examples in English. Step through a statement, follow
the arrow from a pointer to its target, then go back to compare the previous
values. Try redirecting a pointer and predicting which integer the next write
will change. Use the on-screen buttons or Tab and Enter or Space.

The visualizer runs in a browser without a compiler or sign-in.
[Optional analytics](analytics.md) is off by default. Open Analytics and
privacy to allow or stop counting future loads in this browser.
Execution and addresses are simulated. Examples use signed 32-bit integers
and one scope. Arbitrary code, pointer arithmetic and lifetime management
are outside this release. Text labels describe relationships even without SVG.

## Before publication

Confirm the approved commit passed hosted CI. Complete [manual checks](browser-testing.md)
for screen readers, touch devices, Firefox and WebKit. Review incomplete axe
contrast and definition-label results. Verify the [Pages settings and smoke tests](deployment.md)
after deployment approval. Only add the verified public link, release date
and tag after explicit release approval.
