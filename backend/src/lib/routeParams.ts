export type EventIdParams = { eventId: string };

export function eventIdFrom(params: object): string {
  return (params as EventIdParams).eventId;
}
