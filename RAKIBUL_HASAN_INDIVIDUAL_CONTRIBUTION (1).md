# Individual Contribution – Rakibul Hasan

**Project:** SafeRoute – A Web-Based Emergency Reporting and Public Safety Incident Management System  
**Course:** Software Engineering (502098-002/3)  
**Student:** Rakibul Hasan  
**Student ID:** 20244222  
**Assigned role:** Product Owner / Analyst

## 1. Role and responsibility

As the Product Owner / Analyst, my responsibility is to help the team understand what SafeRoute should do and why its features are needed. I focus on requirements analysis, user stories, acceptance criteria, product-backlog organization, and communication of stakeholder needs to the development team.

My role is to clarify and organize requirements. Implementation and testing activities are shared with the developers and QA role; this document does not claim that I personally implemented every feature or executed every test.

## 2. Project understanding

SafeRoute is an academic web-based system for reporting and managing public-safety incidents. Residents can submit reports and follow their status. Operators review reports, supervisors prioritize and assign verified incidents to response units, response-unit members update progress, administrators manage system configuration, and managers view summaries.

SafeRoute is a reporting and coordination prototype. It is not an emergency dispatch service and does not guarantee an emergency response.

## 3. Requirements-analysis contribution

The project documentation identifies these main user groups and needs:

| Stakeholder / user | Main need |
|---|---|
| Resident | Submit an incident report and follow its status |
| Operator | Search, filter, review, verify, clarify, or reject reports |
| Supervisor | Set priority and assign verified incidents to response units |
| Response-unit member | View incidents assigned to their unit and update progress |
| Administrator | Manage roles, response units, and incident categories |
| Manager | View summaries, trends, and unit workload |

My Product Owner / Analyst responsibility is to keep these needs clear and communicate them to the team.

## 4. User stories in the project

The project documentation defines 10 user stories:

| ID | User story summary |
|---|---|
| US-1 | A resident submits an incident report with category, description, location, optional time, and photos. |
| US-2 | A resident receives a unique reference number and views their own reports and status. |
| US-3 | An operator searches, filters, and verifies reports. |
| US-4 | A supervisor sets priority and assigns a verified incident to a response unit. |
| US-5 | A response-unit member sees only their unit's assigned incidents and updates progress. |
| US-6 | An administrator manages user roles, incident categories, and response units. |
| US-7 | A manager views summaries by category, location, priority, and status, including unit workload. |
| US-8 | An operator requests more information or rejects false/duplicate reports with a reason. |
| US-9 | A supervisor identifies open reports that have passed their response target. |
| US-10 | A user switches between Korean and English and between light and dark themes on a phone or computer. |

## 5. Example acceptance criteria

Acceptance criteria describe the conditions that must be met for a user story to be considered complete. The following examples make the requirements testable.

### US-1: Submit an incident report

- The resident can select an incident category.
- The resident can enter a description and provide a location.
- The resident can optionally provide the occurrence time and attach photos.
- The system validates required information and does not create an incomplete report.
- After a valid submission, the system saves the report and displays a unique reference number.

### US-2: View own reports

- An authenticated resident can view their own submitted reports.
- The resident can see the status and details of each report they are allowed to access.
- The resident cannot view another resident's report.

### US-4: Assign an incident

- Only an authorized supervisor or administrator can assign a verified incident.
- The supervisor selects an active response unit and sets a priority.
- The assignment and status change are saved in the report history.

These examples are intended to clarify expected behaviour for the team and can be checked during review and testing.

## 6. Functional and non-functional requirements

The project documentation records **17 functional requirements (FR-01 to FR-17)** and **8 non-functional requirements (NFR-01 to NFR-08)**.

- Functional requirements describe what the system does, such as report submission, validation, status tracking, assignment, notifications, dashboards, map pins, and language switching.
- Non-functional requirements describe quality expectations, such as security, privacy, availability, performance, usability, reliability, maintainability, and accessibility.

As Product Owner / Analyst, I need to check that the user stories and stakeholder needs are represented by clear requirements and that the requirements are understandable to the development and QA team.

## 7. Product backlog and prioritization

A product backlog is an organized list of features and work items for the team. The presentation describes 10 user stories in a prioritized backlog.

My responsibility in this area is to help the team:

1. Keep user stories understandable and connected to stakeholder needs.
2. Clarify the expected result of each story.
3. Identify important or unclear requirements.
4. Discuss priorities with the team.
5. Review whether implemented work matches the agreed acceptance criteria.

## 8. Communication and collaboration

I communicate requirements and clarify questions between the project needs and the development team. Examples of useful discussions include:

- Confirming what information is required when a resident submits a report.
- Clarifying which roles are allowed to review, assign, or update incidents.
- Discussing what should happen when a report is rejected or marked as a duplicate.
- Confirming what residents can see about their own reports.
- Reviewing whether the interface requirements for Korean/English and light/dark themes are clear.

## 9. Requirement review and follow-up

The project documentation includes automated and manual test scenarios. Items that need follow-up include manual checks for resident privacy, map/photo submission, queue ordering, and language/theme switching, as well as performance measurement.

I can support the team by checking that these scenarios match the user stories and acceptance criteria and by discussing unclear results with the QA Lead. I should not mark a test as passed unless the team has actually run it and recorded the result.

## 10. Individual contribution summary

My assigned contribution to SafeRoute is requirements-focused:

- Requirements elicitation and analysis.
- Understanding stakeholder needs and user roles.
- Organizing and explaining the 10 user stories.
- Clarifying acceptance criteria.
- Reviewing the 17 functional and 8 non-functional requirements.
- Supporting product-backlog organization and prioritization.
- Communicating requirement clarifications to teammates.
- Reviewing whether proposed features match the agreed requirements.

This document records my assigned role and the requirements-analysis work associated with it. Any additional work completed during the project should be added with evidence, such as GitHub issues, pull requests, meeting notes, or reviewed requirements.

---

**Prepared by:** Rakibul Hasan  
**Role:** Product Owner / Analyst  
**Student ID:** 20244222
