[Redux auth.user.id changes]
│
▼
NotificationSocketProvider effect

- derive origin from API_BASE_URL
- get singleton socket instance
- if (userId) socket.connect(userId, onNotification)
  │
  ├─ socket.io connects to `${origin}/ws/notifications`
  │ - auth: { userId }
  │ - handlers: "connect" | "disconnect" | "notification"
  │
  └─ on "notification": normalize → dispatch(addOne) → toast.info
