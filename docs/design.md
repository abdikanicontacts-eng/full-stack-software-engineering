# Core System Design

## 1. User Stories

1. As a visitor, I want to view communities so that I can discover groups.
2. As a user, I want to create a community so that people can share interests.
3. As a user, I want to search communities by name so that I can find groups easily.
4. As a user, I want to join a community so that I can participate.
5. As a community member, I want to create posts so that I can share information.
6. As a community member, I want to comment on posts so that I can discuss topics.
7. As a community owner, I want to manage members so that my community stays organized.
8. As a platform administrator, I want to manage users and communities so that the platform remains safe.

## 2. Roles

### Platform-Level Roles

- Admin: Manages the entire platform, users, and communities.
- User: Can create communities, join communities, create posts, and comment.

### Community-Level Roles

- Owner: Creates and manages a community and its members.
- Moderator: Helps manage members and community content.
- Member: Participates in discussions and creates posts and comments.

## 3. Entities

### 1. User
- id: string
- name: string
- email: string
- password: string
- platformRole: Admin | User
- createdAt: Date

### 2. Community
- id: string
- name: string
- description: string
- type: string
- createdAt: Date

### 3. Membership
- id: string
- userId: string
- communityId: string
- role: Owner | Moderator | Member
- joinedAt: Date

### 4. Post
- id: string
- userId: string
- communityId: string
- title: string
- content: string
- createdAt: Date

### 5. Comment
- id: string
- postId: string
- userId: string
- content: string
- createdAt: Date

## 4. API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/communities | Get all communities |
| GET | /api/communities?search=name | Search communities by name |
| GET | /api/communities/:id | Get a community by ID |
| POST | /api/communities | Create a community |
| GET | /api/users | Get all users |
| GET | /api/users/:id | Get a user by ID |
| POST | /api/users | Create a user |
| POST | /api/communities/:id/members | Join a community |
| GET | /api/communities/:id/members | Get community members |
| POST | /api/communities/:id/posts | Create a post |
| GET | /api/communities/:id/posts | Get community posts |
| POST | /api/posts/:id/comments | Create a comment |
| GET | /api/posts/:id/comments | Get post comments |
