# Sora business model

Sora supports two business modes: **Stores** and **Hospitality**. These are onboarding defaults, not separate application architectures.

## Core rule

Model what a business sells and what a customer can request. Do not encode every industry as its own product flow.

An industry such as retail, grocery, hotel, restaurant, airport, coworking, or events selects useful defaults. The business can configure the actual catalogue, resource types, tiers, availability, and agent actions.

## Store mode

Store workspaces start with capabilities for:

- Product catalogue: names, descriptions, variants, prices, and availability.
- Order requests: capture what the caller wants and the relevant customer details.
- Fulfilment: delivery or pickup, with business-defined windows and service areas.
- Staff handoff: route requests that need a person or an unavailable integration.

A product should not be treated as available just because the AI remembers it. Availability must come from the workspace's current catalogue or a connected source.

## Hospitality mode

Hospitality workspaces start with capabilities for:

- Bookable resources: rooms, tables, lounges, parking spaces, event spaces, or other business-defined resources.
- Resource tiers: the business creates its own names, capacities, quantities, prices, and attributes. Examples include room categories or table sizes, but Sora must not hard-code those labels.
- Service requests: bookable or request-based services such as airport assistance, transfers, or guest services.
- Availability and reservations: collect dates, times, duration, party size, capacity, and customer details.

A resource type is the reusable concept. A hotel can define rooms, a restaurant can define tables, and an airport operator can define lounges or assistance slots without a new industry-specific schema.

## Shared capability layer

The agent runtime should expose typed actions based on the workspace configuration. Initial action families:

- catalog.search
- orders.create_request
- fulfillment.schedule_request
- resources.check_availability
- reservations.create_request
- services.create_request
- customers.capture
- staff.handoff

Only expose actions that the workspace has enabled and configured. Keep business rules in domain services, not in the voice WebSocket handler or prompt text.

## Data boundaries

- Every business-owned record must include workspaceId.
- Every read and write must be scoped to a workspace the signed-in user belongs to.
- Never trust a workspace ID supplied by a client without checking membership.
- Agent tools must use the same tenant-scoped domain services as dashboard requests.

## Confirmation and trust

A request is not a confirmed order, delivery, reservation, or appointment until the relevant business system verifies it. Without a live integration, Sora records a request and clearly tells the caller that the team must confirm it.

## Keep the product lean

Start with the shared primitives: workspace, membership, catalogue item, resource type, resource tier, availability, request, customer, and agent action. Add industry presets as configuration data. Avoid separate hotel, restaurant, airport, or retail modules unless a real workflow proves they need distinct behaviour.

## Configurable offerings

The first shared catalogue primitive is an **offering**. An offering belongs to a workspace and is one of:

- `product`: something the business sells, optionally with stock quantity and delivery/pickup fulfilment.
- `resource`: something customers can reserve, such as a room, table, lounge, parking space, or event area.
- `service`: a bookable or requestable service, including airport assistance, transfers, or on-site support.

Every offering can define its own category, description, price, availability windows, blackout dates, capacity, quantity, and arbitrary text attributes. Resources and services can define business-owned tiers with their own names, capacities, quantities, prices, features, and rules. Tier labels are never hardcoded by industry.

The API treats an offering as a configurable record, not as proof of live availability. A reservation or order request must still be checked against current inventory, scheduling rules, or an external system before Sora confirms it.
