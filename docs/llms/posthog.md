# PostHog Platform Documentation

## Introduction

PostHog is an all-in-one, open source platform for building successful products that provides comprehensive analytics and product engineering tools. The platform combines product analytics, web analytics, session replay, feature flags, experiments, error tracking, surveys, data warehouse capabilities, and data pipelines into a unified solution. Built with a Django backend and React frontend, PostHog uses ClickHouse for high-performance data warehousing and offers both cloud-hosted and self-hosted deployment options.

The platform is designed to help product teams understand user behavior through event-based analytics, safely roll out features with progressive deployment controls, run statistically significant experiments, monitor application health, and collect user feedback. PostHog provides a generous free tier for each product and supports multiple SDKs across web, mobile, and backend environments, making it accessible for teams of all sizes. The codebase includes sophisticated features like HogQL (a SQL-like query language), real-time session replay with privacy controls, and a comprehensive API for programmatic access to all platform capabilities.

## API Endpoints and Core Functionality

### Event Capture API

Internal event capture system for submitting analytics events to the PostHog platform.

```python
from posthog.api.capture import capture_internal
from datetime import datetime

# Capture an internal event
response = capture_internal(
    token="phc_your_project_token",
    event_name="$pageview",
    event_source="django_app",
    distinct_id="user_123",
    timestamp=datetime.now(),
    properties={
        "$current_url": "https://app.example.com/dashboard",
        "$browser": "Chrome",
        "plan": "enterprise"
    },
    process_person_profile=True
)

# The function automatically routes to correct endpoint based on event type
# Session recording events go to replay endpoint, analytics events go to analytics endpoint
# Includes automatic retry logic with exponential backoff
```

### Feature Flag Evaluation API

Feature flag evaluation endpoint for checking flag values and enabling progressive rollouts.

```python
# API endpoint: POST /api/feature_flag/local_evaluation
# Headers: Authorization: Bearer your_personal_api_key

import requests

response = requests.post(
    "https://app.posthog.com/api/feature_flag/local_evaluation",
    headers={
        "Authorization": "Bearer phx_your_personal_api_key"
    },
    json={
        "send_cohorts": True
    }
)

# Response includes all flags for local evaluation
flags_data = response.json()
# {
#   "flags": [
#     {
#       "id": 123,
#       "key": "new-checkout-flow",
#       "active": true,
#       "filters": {
#         "groups": [
#           {
#             "properties": [],
#             "rollout_percentage": 50
#           }
#         ]
#       }
#     }
#   ]
# }

# Individual flag evaluation via decide endpoint
decide_response = requests.post(
    "https://app.posthog.com/decide",
    params={"v": "3"},
    json={
        "api_key": "phc_your_project_token",
        "distinct_id": "user_123",
        "groups": {"company": "company_456"},
        "person_properties": {
            "email": "user@example.com",
            "plan": "enterprise"
        },
        "group_properties": {
            "company": {
                "name": "Acme Corp"
            }
        }
    }
)

# Response includes feature flags, config, and surveys
result = decide_response.json()
# {
#   "featureFlags": {
#     "new-checkout-flow": true,
#     "beta-features": "variant-a"
#   },
#   "config": {"enable_collect_everything": true},
#   "sessionRecording": false,
#   "surveys": []
# }
```

### Events Query API

Query and retrieve events with filtering, pagination, and export capabilities.

```python
# API endpoint: GET /api/environments/:team_id/events
# List events with filters

import requests

response = requests.get(
    "https://app.posthog.com/api/environments/12345/events",
    headers={"Authorization": "Bearer phx_your_personal_api_key"},
    params={
        "event": "$pageview",
        "properties": [{"key": "plan", "value": "enterprise", "operator": "exact"}],
        "after": "2025-01-01T00:00:00Z",
        "before": "2025-12-24T00:00:00Z",
        "limit": 100,
        "orderBy": ["-timestamp"]
    }
)

events = response.json()
# {
#   "next": "http://api.example.org/events/?offset=100&limit=100",
#   "results": [
#     {
#       "id": "01234567-89ab-cdef-0123-456789abcdef",
#       "distinct_id": "user_123",
#       "properties": {
#         "$current_url": "https://app.example.com/dashboard",
#         "plan": "enterprise"
#       },
#       "event": "$pageview",
#       "timestamp": "2025-12-24T12:00:00Z",
#       "person": {
#         "properties": {
#           "email": "user@example.com"
#         }
#       }
#     }
#   ]
# }

# Export events to CSV
csv_response = requests.get(
    "https://app.posthog.com/api/environments/12345/events",
    headers={
        "Authorization": "Bearer phx_your_personal_api_key",
        "Accept": "text/csv"
    },
    params={
        "event": "$pageview",
        "limit": 3500
    }
)
```

### Insights API

Create, retrieve, and manage insights for data visualization and analysis.

```python
# API endpoint: POST /api/environments/:team_id/insights
# Create a trends insight

import requests

insight = requests.post(
    "https://app.posthog.com/api/environments/12345/insights",
    headers={"Authorization": "Bearer phx_your_personal_api_key"},
    json={
        "name": "Page views by browser",
        "filters": {
            "insight": "TRENDS",
            "events": [
                {
                    "id": "$pageview",
                    "name": "$pageview",
                    "type": "events",
                    "order": 0
                }
            ],
            "breakdown": "$browser",
            "breakdown_type": "event",
            "date_from": "-30d",
            "interval": "day"
        },
        "tags": ["marketing", "analytics"]
    }
)

result = insight.json()
# {
#   "id": 789,
#   "short_id": "abc123",
#   "name": "Page views by browser",
#   "filters": {...},
#   "query": null,
#   "result": [
#     {
#       "action": {"id": "$pageview", "name": "$pageview"},
#       "label": "Chrome",
#       "count": 1500,
#       "data": [50, 75, 100, ...],
#       "labels": ["2025-11-24", "2025-11-25", ...]
#     }
#   ],
#   "created_at": "2025-12-24T12:00:00Z"
# }

# Create a funnel insight
funnel_insight = requests.post(
    "https://app.posthog.com/api/environments/12345/insights",
    headers={"Authorization": "Bearer phx_your_personal_api_key"},
    json={
        "name": "Signup funnel",
        "filters": {
            "insight": "FUNNELS",
            "events": [
                {"id": "viewed_signup_page", "type": "events", "order": 0},
                {"id": "submitted_email", "type": "events", "order": 1},
                {"id": "verified_email", "type": "events", "order": 2},
                {"id": "completed_signup", "type": "events", "order": 3}
            ],
            "funnel_viz_type": "steps",
            "date_from": "-7d"
        }
    }
)

# Refresh an insight with latest data
refreshed = requests.get(
    "https://app.posthog.com/api/environments/12345/insights/789",
    headers={"Authorization": "Bearer phx_your_personal_api_key"},
    params={"refresh": "true"}
)
```

### HogQL Query API

Execute SQL-like queries using HogQL for custom data analysis.

```python
# API endpoint: POST /api/environments/:team_id/query
# Execute HogQL query

import requests

query_response = requests.post(
    "https://app.posthog.com/api/environments/12345/query",
    headers={"Authorization": "Bearer phx_your_personal_api_key"},
    json={
        "query": {
            "kind": "HogQLQuery",
            "query": """
                SELECT
                    properties.$browser as browser,
                    count() as pageviews,
                    count(DISTINCT distinct_id) as unique_users
                FROM events
                WHERE
                    event = '$pageview'
                    AND timestamp >= now() - INTERVAL 7 DAY
                GROUP BY browser
                ORDER BY pageviews DESC
                LIMIT 10
            """
        }
    }
)

results = query_response.json()
# {
#   "results": [
#     ["Chrome", 15000, 1250],
#     ["Safari", 8000, 750],
#     ["Firefox", 3000, 300]
#   ],
#   "columns": ["browser", "pageviews", "unique_users"],
#   "types": ["String", "UInt64", "UInt64"],
#   "hogql": "SELECT ...",
#   "timings": [
#     {"k": "query_execution", "t": 0.123}
#   ]
# }

# Query with variables
parameterized_query = requests.post(
    "https://app.posthog.com/api/environments/12345/query",
    headers={"Authorization": "Bearer phx_your_personal_api_key"},
    json={
        "query": {
            "kind": "HogQLQuery",
            "query": "SELECT * FROM events WHERE event = {event_name} LIMIT {limit}",
            "values": {
                "event_name": "$pageview",
                "limit": 100
            }
        }
    }
)
```

### Feature Flags Management API

Create and manage feature flags with targeting rules and rollout percentages.

```python
# API endpoint: POST /api/environments/:team_id/feature_flags
# Create a feature flag

import requests

flag = requests.post(
    "https://app.posthog.com/api/environments/12345/feature_flags",
    headers={"Authorization": "Bearer phx_your_personal_api_key"},
    json={
        "key": "new-dashboard-ui",
        "name": "New Dashboard UI",
        "active": True,
        "filters": {
            "groups": [
                {
                    "properties": [
                        {
                            "key": "email",
                            "value": "@acme.com",
                            "operator": "icontains",
                            "type": "person"
                        }
                    ],
                    "rollout_percentage": 100
                },
                {
                    "properties": [],
                    "rollout_percentage": 25
                }
            ],
            "multivariate": {
                "variants": [
                    {"key": "control", "rollout_percentage": 50},
                    {"key": "test", "rollout_percentage": 50}
                ]
            }
        },
        "ensure_experience_continuity": True
    }
)

created_flag = flag.json()
# {
#   "id": 456,
#   "key": "new-dashboard-ui",
#   "name": "New Dashboard UI",
#   "active": true,
#   "filters": {...},
#   "created_at": "2025-12-24T12:00:00Z",
#   "created_by": {"id": 1, "email": "admin@example.com"},
#   "usage_dashboard": null
# }

# Update flag rollout
updated_flag = requests.patch(
    "https://app.posthog.com/api/environments/12345/feature_flags/456",
    headers={"Authorization": "Bearer phx_your_personal_api_key"},
    json={
        "filters": {
            "groups": [
                {
                    "properties": [],
                    "rollout_percentage": 50
                }
            ]
        }
    }
)

# Get flag activity log
activity = requests.get(
    "https://app.posthog.com/api/environments/12345/feature_flags/456/activity",
    headers={"Authorization": "Bearer phx_your_personal_api_key"}
)
```

### Cohorts API

Create and manage user cohorts for targeting and analysis.

```python
# API endpoint: POST /api/environments/:team_id/cohorts
# Create a cohort

import requests

cohort = requests.post(
    "https://app.posthog.com/api/environments/12345/cohorts",
    headers={"Authorization": "Bearer phx_your_personal_api_key"},
    json={
        "name": "Active enterprise users",
        "description": "Users on enterprise plan who logged in this week",
        "filters": {
            "properties": {
                "type": "AND",
                "values": [
                    {
                        "type": "AND",
                        "values": [
                            {
                                "key": "plan",
                                "value": "enterprise",
                                "type": "person",
                                "operator": "exact"
                            },
                            {
                                "key": "login",
                                "value": "login",
                                "event_type": "events",
                                "time_value": 7,
                                "time_interval": "day",
                                "type": "behavioral",
                                "operator": "gte",
                                "operator_value": 1
                            }
                        ]
                    }
                ]
            }
        }
    }
)

created_cohort = cohort.json()
# {
#   "id": 999,
#   "name": "Active enterprise users",
#   "description": "Users on enterprise plan who logged in this week",
#   "filters": {...},
#   "count": 1250,
#   "is_calculating": false,
#   "created_at": "2025-12-24T12:00:00Z"
# }

# Use cohort in feature flag
flag_with_cohort = requests.post(
    "https://app.posthog.com/api/environments/12345/feature_flags",
    headers={"Authorization": "Bearer phx_your_personal_api_key"},
    json={
        "key": "premium-features",
        "name": "Premium Features",
        "active": True,
        "filters": {
            "groups": [
                {
                    "properties": [
                        {
                            "key": "id",
                            "value": 999,
                            "type": "cohort"
                        }
                    ],
                    "rollout_percentage": 100
                }
            ]
        }
    }
)
```

### Dashboards API

Manage dashboards and organize insights for visualization.

```python
# API endpoint: POST /api/environments/:team_id/dashboards
# Create a dashboard

import requests

dashboard = requests.post(
    "https://app.posthog.com/api/environments/12345/dashboards",
    headers={"Authorization": "Bearer phx_your_personal_api_key"},
    json={
        "name": "Product metrics",
        "description": "Key product metrics and KPIs",
        "pinned": True,
        "tags": ["product", "kpis"],
        "filters": {
            "date_from": "-30d"
        }
    }
)

created_dashboard = dashboard.json()
# {
#   "id": 111,
#   "name": "Product metrics",
#   "description": "Key product metrics and KPIs",
#   "pinned": true,
#   "created_at": "2025-12-24T12:00:00Z",
#   "tiles": []
# }

# Add insight to dashboard
tile = requests.post(
    "https://app.posthog.com/api/environments/12345/insights/789/add_to_dashboard",
    headers={"Authorization": "Bearer phx_your_personal_api_key"},
    json={
        "dashboard_id": 111,
        "layouts": {
            "sm": {"x": 0, "y": 0, "w": 6, "h": 4}
        }
    }
)

# Share dashboard with external link
shared_dashboard = requests.patch(
    "https://app.posthog.com/api/environments/12345/dashboards/111",
    headers={"Authorization": "Bearer phx_your_personal_api_key"},
    json={
        "is_shared": True
    }
)
```

### Surveys API

Create and manage user surveys for feedback collection.

```python
# API endpoint: POST /api/environments/:team_id/surveys
# Create a survey

import requests

survey = requests.post(
    "https://app.posthog.com/api/environments/12345/surveys",
    headers={"Authorization": "Bearer phx_your_personal_api_key"},
    json={
        "name": "Product feedback survey",
        "description": "Collect feedback on new features",
        "type": "popover",
        "questions": [
            {
                "type": "rating",
                "question": "How satisfied are you with our product?",
                "display": "number",
                "scale": 10,
                "lower_bound_label": "Not satisfied",
                "upper_bound_label": "Very satisfied"
            },
            {
                "type": "open",
                "question": "What can we improve?"
            }
        ],
        "start_date": "2025-12-25T00:00:00Z",
        "targeting_flag_filters": {
            "groups": [
                {
                    "properties": [
                        {
                            "key": "plan",
                            "value": "enterprise",
                            "type": "person"
                        }
                    ],
                    "rollout_percentage": 20
                }
            ]
        },
        "appearance": {
            "backgroundColor": "#ffffff",
            "submitButtonColor": "#5375ff",
            "position": "right"
        }
    }
)

created_survey = survey.json()
# {
#   "id": "018d1234-5678-9abc-def0-123456789abc",
#   "name": "Product feedback survey",
#   "type": "popover",
#   "questions": [...],
#   "start_date": "2025-12-25T00:00:00Z",
#   "created_at": "2025-12-24T12:00:00Z",
#   "responses_count": 0
# }

# Get survey responses
responses = requests.get(
    "https://app.posthog.com/api/environments/12345/surveys/018d1234-5678-9abc-def0-123456789abc/responses",
    headers={"Authorization": "Bearer phx_your_personal_api_key"}
)
```

### Persons API

Query and manage person data with properties and merging capabilities.

```python
# API endpoint: GET /api/environments/:team_id/persons
# Search for persons

import requests

persons = requests.get(
    "https://app.posthog.com/api/environments/12345/persons",
    headers={"Authorization": "Bearer phx_your_personal_api_key"},
    params={
        "properties": [
            {
                "key": "email",
                "value": "@acme.com",
                "operator": "icontains",
                "type": "person"
            }
        ],
        "limit": 100
    }
)

results = persons.json()
# {
#   "results": [
#     {
#       "id": "01234567-89ab-cdef-0123-456789abcdef",
#       "distinct_ids": ["user_123", "anon_456"],
#       "properties": {
#         "email": "user@acme.com",
#         "name": "John Doe",
#         "plan": "enterprise",
#         "$initial_browser": "Chrome"
#       },
#       "created_at": "2025-01-15T10:30:00Z"
#     }
#   ],
#   "next": "http://..."
# }

# Get person with events
person_detail = requests.get(
    "https://app.posthog.com/api/environments/12345/persons/01234567-89ab-cdef-0123-456789abcdef",
    headers={"Authorization": "Bearer phx_your_personal_api_key"}
)

# Update person properties
updated_person = requests.patch(
    "https://app.posthog.com/api/environments/12345/persons/01234567-89ab-cdef-0123-456789abcdef",
    headers={"Authorization": "Bearer phx_your_personal_api_key"},
    json={
        "properties": {
            "plan": "enterprise",
            "account_manager": "Jane Smith"
        }
    }
)

# Delete person (GDPR compliance)
delete_response = requests.delete(
    "https://app.posthog.com/api/environments/12345/persons/01234567-89ab-cdef-0123-456789abcdef",
    headers={"Authorization": "Bearer phx_your_personal_api_key"}
)
```

### Session Recordings API

Access and manage session replay recordings.

```python
# API endpoint: GET /api/environments/:team_id/session_recordings
# List session recordings

import requests

recordings = requests.get(
    "https://app.posthog.com/api/environments/12345/session_recordings",
    headers={"Authorization": "Bearer phx_your_personal_api_key"},
    params={
        "date_from": "2025-12-01",
        "date_to": "2025-12-24",
        "events": [
            {"id": "$pageview", "type": "events", "order": 0}
        ],
        "person_uuid": "01234567-89ab-cdef-0123-456789abcdef",
        "limit": 50
    }
)

sessions = recordings.json()
# {
#   "results": [
#     {
#       "id": "recording_abc123",
#       "distinct_id": "user_123",
#       "viewed": false,
#       "recording_duration": 456.78,
#       "start_time": "2025-12-24T10:00:00Z",
#       "end_time": "2025-12-24T10:07:36Z",
#       "click_count": 15,
#       "keypress_count": 87,
#       "person": {
#         "id": "01234567-89ab-cdef-0123-456789abcdef",
#         "properties": {"email": "user@example.com"}
#       }
#     }
#   ]
# }

# Get recording snapshots
recording_detail = requests.get(
    "https://app.posthog.com/api/environments/12345/session_recordings/recording_abc123",
    headers={"Authorization": "Bearer phx_your_personal_api_key"}
)

# Mark recording as viewed
viewed = requests.patch(
    "https://app.posthog.com/api/environments/12345/session_recordings/recording_abc123",
    headers={"Authorization": "Bearer phx_your_personal_api_key"},
    json={"viewed": True}
)
```

### Experiments API

Create and analyze A/B tests and multivariate experiments.

```python
# API endpoint: POST /api/environments/:team_id/experiments
# Create an experiment

import requests

experiment = requests.post(
    "https://app.posthog.com/api/environments/12345/experiments",
    headers={"Authorization": "Bearer phx_your_personal_api_key"},
    json={
        "name": "Checkout button color test",
        "description": "Test green vs blue checkout button",
        "feature_flag_key": "checkout-button-color",
        "parameters": {
            "feature_flag_variants": [
                {"key": "control", "rollout_percentage": 50},
                {"key": "test", "rollout_percentage": 50}
            ]
        },
        "filters": {
            "events": [
                {"id": "$pageview", "name": "$pageview", "type": "events"},
                {"id": "purchase_completed", "name": "purchase_completed", "type": "events"}
            ],
            "properties": []
        },
        "start_date": "2025-12-25T00:00:00Z"
    }
)

created_experiment = experiment.json()
# {
#   "id": 555,
#   "name": "Checkout button color test",
#   "feature_flag": {
#     "id": 456,
#     "key": "checkout-button-color",
#     "filters": {
#       "multivariate": {
#         "variants": [
#           {"key": "control", "rollout_percentage": 50},
#           {"key": "test", "rollout_percentage": 50}
#         ]
#       }
#     }
#   },
#   "start_date": "2025-12-25T00:00:00Z",
#   "created_at": "2025-12-24T12:00:00Z"
# }

# Get experiment results
results = requests.get(
    "https://app.posthog.com/api/environments/12345/experiments/555/results",
    headers={"Authorization": "Bearer phx_your_personal_api_key"}
)

# Stop experiment
stopped_experiment = requests.patch(
    "https://app.posthog.com/api/environments/12345/experiments/555",
    headers={"Authorization": "Bearer phx_your_personal_api_key"},
    json={
        "end_date": "2025-12-30T00:00:00Z"
    }
)
```

## Summary and Integration Patterns

PostHog provides a comprehensive platform for product analytics and feature management through a well-structured REST API and multiple SDKs. The primary use cases include tracking user behavior through event capture, managing feature rollouts with sophisticated targeting rules, running controlled experiments to measure impact, analyzing user journeys with funnels and retention analysis, and collecting qualitative feedback through surveys. Teams typically integrate PostHog by instrumenting their applications with the JavaScript SDK for web tracking, mobile SDKs for iOS and Android, and backend SDKs for server-side event capture and feature flag evaluation.

The platform follows REST principles with consistent authentication via API keys or personal access tokens, JSON request/response formats, and standard HTTP methods. Integration patterns typically involve using the decide endpoint for client-side feature flag evaluation, the capture endpoint for event ingestion, HogQL for custom analytics queries, and webhook integrations for real-time data pipelines. The API supports both synchronous and asynchronous operations with rate limiting, caching strategies for performance, and comprehensive error handling. PostHog's architecture enables teams to build data-driven products by providing unified access to analytics, experimentation, and user feedback systems through a single platform with flexible deployment options.
