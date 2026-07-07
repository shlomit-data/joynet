"use client";

import Link from "next/link";
import { Grid2X2, Plus } from "lucide-react";
import { FormEvent, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { formatHebrewDate } from "@/lib/memory-utils";
import { useMemoryStore } from "@/lib/use-memory-store";

export function BoardsClient() {
  const { boards, items, addBoard } = useMemoryStore();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await addBoard(name, description);
    setName("");
    setDescription("");
  }

  return (
    <>
      <PageHeader
        copy="אוספים פרטיים לרעיונות, עבודה, בית, חופשות וכל מה שחוזר לחיים."
        kicker="Collections"
        title="לוחות"
      />

      <section className="content-grid">
        <div className="panel">
          <div className="panel-header">
            <h3 className="panel-title">אוספים</h3>
            <Grid2X2 size={18} aria-hidden="true" />
          </div>
          <div className="panel-body list-stack">
            {boards.map((board) => {
              const count = items.filter((item) => item.board_ids.includes(board.id)).length;
              return (
                <Link className="list-row" href={`/boards/${board.id}`} key={board.id}>
                  <div>
                    <h3 className="memory-card-title">{board.name}</h3>
                    <p className="memory-card-copy">{board.description}</p>
                    <p className="memory-card-copy">{formatHebrewDate(board.updated_at)}</p>
                  </div>
                  <span className="tag-pill" data-tone="cyan">
                    {count}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        <aside className="panel">
          <div className="panel-header">
            <h3 className="panel-title">לוח חדש</h3>
          </div>
          <form className="panel-body form-grid" onSubmit={submit}>
            <div className="field">
              <label>שם</label>
              <input
                className="input"
                onChange={(event) => setName(event.target.value)}
                required
                value={name}
              />
            </div>
            <div className="field">
              <label>תיאור</label>
              <textarea
                className="textarea"
                onChange={(event) => setDescription(event.target.value)}
                value={description}
              />
            </div>
            <button className="button button-primary" type="submit">
              <Plus size={18} aria-hidden="true" />
              יצירה
            </button>
          </form>
        </aside>
      </section>
    </>
  );
}
