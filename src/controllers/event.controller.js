import * as eventService from "#services/event.service";

export async function listEvents(req, res) {
  const events = await eventService.listEvents(req.user.id);
  res.status(200).json({ ok: true, data: events });
}

export async function createEvent(req, res) {
  const event = await eventService.createEvent(req.user.id, req.body);
  res.status(201).json({ ok: true, data: event });
}

export async function joinEvent(req, res) {
  const event = await eventService.joinEvent(req.user.id, req.params.id);
  res.status(200).json({ ok: true, data: event });
}

export async function leaveEvent(req, res) {
  const event = await eventService.leaveEvent(req.user.id, req.params.id);
  res.status(200).json({ ok: true, data: event });
}
