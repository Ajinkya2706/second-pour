import { useState } from "react";
import { addressError, saved } from "../../domain/payment";
import { Dialog } from "../../shared/ui";
import { Button } from "../../shared/Button";
export function Addresses() {
  const [list, update] = useState([saved]),
    [selected, select] = useState(0),
    [draft, edit] = useState<typeof saved | null>(null),
    [adding, add] = useState(false);
  const error = draft ? addressError(draft) : "";
  return (
    <section className="panel">
      <h2>Delivery address</h2>
      {list.map((a, i) => (
        <label className="choice" key={i}>
          <input
            type="radio"
            name="address"
            checked={selected === i}
            onChange={() => select(i)}
          />
          <span>
            {a.Name}
            <small>
              {a.Street}, {a.City}, {a.State} {a.PIN} · {a.Phone}
            </small>
          </span>
        </label>
      ))}
      <div className="row">
        <button
          className="link"
          onClick={() => {
            edit(list[selected]);
            add(false);
          }}
        >
          Edit address
        </button>
        <button
          className="link"
          onClick={() => {
            edit({
              Name: "",
              Street: "",
              City: "",
              State: "",
              PIN: "",
              Phone: "",
            });
            add(true);
          }}
        >
          + Add address
        </button>
      </div>
      {draft && (
        <Dialog
          title={adding ? "Add address" : "Edit address"}
          close={() => edit(null)}
        >
          <p>Use fictional details only.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (error) return;
              const next = adding ? list.length : selected;
              const copy = list.slice();
              copy[next] = draft;
              update(copy);
              select(next);
              edit(null);
            }}
          >
            {(Object.keys(draft) as (keyof typeof saved)[]).map((k) => (
              <label className="field" key={k}>
                {k}
                <input
                  required
                  autoComplete="off"
                  maxLength={k === "PIN" ? 6 : k === "Phone" ? 10 : 100}
                  inputMode={["PIN", "Phone"].includes(k) ? "numeric" : "text"}
                  value={draft[k]}
                  onChange={(e) => edit({ ...draft, [k]: e.target.value })}
                />
              </label>
            ))}
            <p role="status">{error}</p>
            <Button fullWidth disabled={!!error}>
              Save address
            </Button>
          </form>
        </Dialog>
      )}
    </section>
  );
}
