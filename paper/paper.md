---
title: "MedikQuantis: An open, multilingual and machine-accessible platform of verifiable clinical calculators"
tags:
  - clinical decision support
  - medical informatics
  - clinical calculators
  - risk scores
  - SMART on FHIR
  - large language models
  - TypeScript
  - multilingual
authors:
  - given-names: Laura
    surname: Piñero Roig
    orcid: 0009-0008-3390-4029
    affiliation: 1
affiliations:
  - name: School of Medicine, University of Barcelona, Barcelona, Spain
    index: 1
date: 7 December 2026
bibliography: paper.bib
---

# Summary

`MedikQuantis` is an open-source platform of 110 validated clinical calculators
and risk scores across 20 specialties, each available in Catalan, Spanish and
English. Clinical scores turn a handful of patient findings into a number that
guides a decision, such as whether to start an anticoagulant or admit a patient
to intensive care. Every calculator in `MedikQuantis` reproduces the formula and
thresholds published by the score's original authors and cites that primary
literature by PubMed identifier, so each result can be traced to its source.
The same calculation logic is available as an interactive web application
([medikquantis.me](https://medikquantis.me)), as an open HTTP API described by
an OpenAPI specification, and as a Model Context Protocol (MCP) server that
lets large-language-model (LLM) agents compute scores as tool calls. A SMART on
FHIR launch can pre-fill a score from an electronic health record (EHR). The
software is written in TypeScript, computes in the client so no patient data is
stored, is tested calculator by calculator, and is released under the MIT
licence.

# Statement of need

Scores such as CHA2DS2-VASc [@lip2010] are embedded in guideline-directed care
[@vangelder2024], and clinicians compute many of them every day. The tools most
people use for this are proprietary, mostly English-only, and not callable by
other software. This creates two problems.

The first is **language and auditability**. Many clinicians and students work
in languages other than English, and closed calculators cannot be inspected,
translated or reused. `MedikQuantis` publishes its formulas, interpretations
and citations openly in three languages, with automated checks that every
calculator is complete in each language.

The second is **machine access**. LLM-based clinical assistants are
increasingly asked to compute scores, but arithmetic done inside a language
model is error-prone and hard to verify; wrong cut-offs and invented thresholds
are a known failure mode. Such systems need a deterministic, auditable
calculation layer that returns the score, its interpretation and its references.
`MedikQuantis` exposes exactly that through its REST API and MCP server
[@anthropic2024mcp], and its SMART on FHIR [@mandel2016] launch shows how a
score can be computed from real EHR data without manual entry.

The audience is clinicians and medical students who need fast, multilingual,
verifiable scoring, and researchers and developers who build decision-support
or LLM-based tools and need an open, reproducible calculation back-end.

# State of the field

The most widely used clinical calculators, such as MDCalc, are free to use but
closed: their implementations cannot be audited, extended or called through an
open interface, and their content is primarily in English. Open alternatives
are scattered single-score scripts or packages tied to one language ecosystem.
The closest open project is `clincalc` [@clincalc], a Rust command-line tool
focused on UK practice and released under the AGPL. Rather than duplicate each
other, the two projects are developed as independent sister implementations
that verify one another: `clincalc` tracks parity against the `MedikQuantis`
registry, and both maintain a shared, point-by-point specification for
CHA2DS2-VASc so that each implementation is checked against the published table
rather than against the other's code. `MedikQuantis` was built as a separate
project, rather than as a contribution to `clincalc`, because its goals differ:
a multilingual, browser-first interface for clinicians, a permissive licence
that allows reuse in any setting, and a web API and MCP server for software
clients.

# Software design

The calculation logic lives in a single framework-independent TypeScript
package (`packages/calculators`). Each calculator is a pure function with a
typed input schema, an interpretation table and its references, registered in
one registry. Every other surface reads from that registry: the Next.js web
application renders forms from the input schemas, the API derives its JSON
Schema and OpenAPI description from them, and the MCP server forwards tool calls
to the API. Keeping the scoring in one place was the main design choice: a
correction to a formula reaches the web interface, the API and AI agents at the
same time, and it can be tested without a browser or network. Computation runs
in the browser for the web interface, so no patient data leaves the device.
Localised text is kept in separate message catalogues per language, and a
parity check fails the build if any calculator is missing a key in any
language. Public API endpoints are rate-limited, and server errors are
monitored.

# Research impact statement

`MedikQuantis` is used as a reference implementation by `clincalc`
[@clincalc]. That project documents parity against the 74 calculators in the
`MedikQuantis` registry (an equivalent existed for 65 of them as of November
2026), converged its CHA2DS2-VASc scoring with `MedikQuantis` through a shared
specification verified against this repository's source at a pinned commit, and
uses `MedikQuantis` Catalan and Spanish content as the translation source for
its multilingual work, with attribution. The API and MCP server make the
calculators directly usable in studies that evaluate LLM-based clinical
assistants, where a deterministic ground truth for score calculation is needed.
The software is archived on Zenodo (concept DOI 10.5281/zenodo.20562617) and is
covered by continuous integration that type-checks, tests and builds every
change.

# AI usage disclosure

I used Claude Code (Anthropic, Claude models, 2026) as a programming assistant
during development, for writing and refactoring parts of the code, tests and
documentation, and to help draft this paper. I made the core decisions myself:
which scores to include and how to group them by specialty, the architecture
that keeps all scoring logic in one tested package shared by the web
application, API and MCP server, and the multilingual design. As a medical
student, I checked every formula, cut-off and interpretation against the
original publications cited by PMID, and reviewed the Catalan and Spanish
clinical text. I also coordinated the shared CHA2DS2-VASc specification with the
`clincalc` project. I reviewed, edited and validated all AI-assisted output
before it was merged.

# Acknowledgements

The author thanks Marcus Baw for the collaboration on shared calculator
specifications, and the SMART Health IT project for the public FHIR sandbox
used to verify the EHR launch. This work received no specific funding.

# References
