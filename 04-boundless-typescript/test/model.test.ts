/**
 * The model and the code say the same: every step of shopping.giraflow.json is played through with the real commands and
 * views, and every scenario in it is a test.
 */

import { readFileSync } from 'node:fs';
import { createEventStore, InMemoryStorage } from 'boundlessdb';
import { scenarios } from 'boundlessdb/testing';
import { describe, expect, it } from 'vitest';
import { consistency, type ShopEvent } from '../src/events.js';
import { commands as realCommands, fold, views as realViews } from '../src/shop.js';

const model: any = JSON.parse(readFileSync(new URL('../shopping.giraflow.json', import.meta.url), 'utf8'));
const commands: Record<string, (data: any) => any> = realCommands;
const views: Record<string, any> = realViews;
const event = (e: { event: string; data: unknown }) => ({ type: e.event, data: e.data }) as ShopEvent;

it('has the same commands and views', () => {
  const inModel = (type: string) => new Set(model.timeline.filter((e: any) => e.type === type).map((e: any) => e.name));
  expect(inModel('command')).toEqual(new Set(Object.keys(commands)));
  expect(inModel('state')).toEqual(new Set(Object.keys(views)));
  expect(inModel('event')).toEqual(new Set(Object.keys(consistency.eventTypes)));
});

it('plays the timeline', async () => {
  const store = createEventStore({ storage: new InMemoryStorage(), consistency });
  let happened: any[] = [];
  let expected: any[] = [];
  for (const { type, name, tick, example, producedBy } of model.timeline) {
    if (type === 'command') {
      expect(happened).toEqual(expected);
      happened = (await store.execute(commands[name](example))).events.map(({ type, data }) => ({ type, data }));
      expected = [];
    } else if (type === 'event' && producedBy) {
      expected.push({ type: name, data: example });
    } else if (type === 'event') {
      await store.append([{ type: name, data: example }], null);
    } else if (type === 'state') {
      const { events } = await store.all<ShopEvent>().read();
      expect(fold(views[name], events), `${name} @${tick}`).toEqual(example);
    }
  }
  expect(happened).toEqual(expected);
});

const { given } = scenarios({ consistency });

describe.each(model.specifications as any[])('$name', ({ name, type, scenarios: cases }) => {
  it.each(cases as any[])('$name', async ({ steps }) => {
    const before: ShopEvent[] = [];
    for (const step of steps) {
      if (type === 'state') {
        before.push(...[step.given].flat().map(event));
        const { key } = views[name];
        const then = key ? { [key(before[0])]: step.then } : step.then;
        await given(...before).project(views[name]).then(then);
      } else if (step.type === 'events-only') {
        before.push(...step.events.map(event));
      } else if (step.fails) {
        await given(...before).when(commands[name](step.when)).thenError(step.fails);
      } else {
        const events = step.produces.map(event);
        await given(...before).when(commands[name](step.when)).then(...events);
        before.push(...events);
      }
    }
  });
});
