"use client";

import { useState, type FormEvent } from "react";
import type { Language } from "./copy";
import styles from "./About.module.css";

// A hands-on example for someone whose orders and bookings live in WhatsApp and Excel:
// written once, then moved along by whoever handles it. Nothing is stored or sent.
const demoCopy = {
  en: {
    title: "Try it: write one order or booking", note: "An example to try, not a client’s project. Nothing is saved or sent.",
    name: "Customer", want: "Order or booking", add: "Write it once", board: "What your team sees",
    stages: ["New", "In progress", "Done"], next: "Move on",
    seed: { name: "Sara", want: "Follow-up visit, Thursday" },
  },
  ar: {
    title: "جرّب: سجّل طلب أو حجز واحد", note: "مثال تجرّبه بإيدك، مش مشروع لعميل. مفيش حاجة بتتحفظ ولا بتتبعت.",
    name: "العميل", want: "الطلب أو الحجز", add: "سجّله مرة واحدة", board: "اللي فريقك بيشوفه",
    stages: ["جديد", "شغالين عليه", "خلص"], next: "انقله",
    seed: { name: "سارة", want: "متابعة يوم الخميس" },
  },
};

export default function OrderDemo({ lang }: { lang: Language }) {
  const c = demoCopy[lang];
  const [orders, setOrders] = useState([{ id: 0, stage: 0, ...c.seed }]);
  const [name, setName] = useState("");
  const [want, setWant] = useState("");

  function add(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || !want.trim()) return;
    setOrders((list) => [{ id: list.length, stage: 0, name: name.trim(), want: want.trim() }, ...list]);
    setName("");
    setWant("");
  }
  const move = (id: number) => setOrders((list) => list.map((order) => order.id === id ? { ...order, stage: order.stage + 1 } : order));

  return (
    <div className={styles.demo}>
      <h4>{c.title}</h4>
      <p>{c.note}</p>
      <form onSubmit={add}>
        <label>{c.name}<input value={name} onChange={(event) => setName(event.target.value)} maxLength={30} required /></label>
        <label>{c.want}<input value={want} onChange={(event) => setWant(event.target.value)} maxLength={60} required /></label>
        <button type="submit">{c.add}</button>
      </form>
      <strong>{c.board}</strong>
      <ul aria-live="polite">
        {orders.map((order) => <li key={order.id}>
          <span><b dir="auto">{order.name}</b> <span dir="auto">{order.want}</span></span>
          <em data-stage={order.stage}>{c.stages[order.stage]}</em>
          {order.stage < c.stages.length - 1 && <button type="button" onClick={() => move(order.id)} aria-label={`${c.next}: ${order.name}`}>{c.next}</button>}
        </li>)}
      </ul>
    </div>
  );
}
