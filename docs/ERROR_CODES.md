# E5 Badminton Ladder Error Codes

This document defines server error codes used in API responses and how clients should interpret them.

## Error Response Shape

All coded failures follow:

```json
{
  "success": false,
  "error": "ERROR_CODE",
  "message": "Human-readable detail"
}
```

## Current Error Codes

| Code | HTTP | Meaning | Typical Trigger |
|---|---:|---|---|
| `EMPTY_PAYLOAD` | 400 | Request body is empty | Missing JSON body on POST/PUT |
| `MISSING_FIELD` | 400 | Required field is missing | Missing admin credentials |
| `INVALID_PAYLOAD` | 400 | Payload structure is invalid | Missing `id`, missing `groupId`, non-array values |
| `INVALID_INPUT` | 400 | Input values failed business validation | Invalid grouping options or season-operation constraints |
| `INVALID_SCORE` | 400 | Score format or range invalid | Non-numeric or negative scores |
| `PLAYER_NOT_FOUND` | 404 | Target player does not exist | Updating/deleting unknown player |
| `MATCH_NOT_FOUND` | 404 | Target match does not exist | Updating unknown match |
| `GROUP_NOT_FOUND` | 404 | Target group does not exist | Resetting unknown group |
| `AUTH_FAILED` | 401 | Admin authentication failed | Wrong username/password |
| `INTERNAL_ERROR` | 500 | Unexpected server failure | Unhandled exceptions in route logic |

## Client Handling Guidance

1. Always display `message` to users.
2. Log both `error` and `message` for troubleshooting.
3. Use `error` for branch logic (for example, retry behavior or custom UI hint).

## Examples

### Invalid payload

```json
{
  "success": false,
  "error": "INVALID_PAYLOAD",
  "message": "Invalid payload. Required: id"
}
```

### Authentication failure

```json
{
  "success": false,
  "error": "AUTH_FAILED",
  "message": "用户名或密码错误！"
}
```

