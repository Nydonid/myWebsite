import React, { useLayoutEffect, useRef, useState } from "react";
import { Ingredient, Recipe } from "../RecipeInterface";
import { clearToken, getToken } from "../auth";

// Shared form for InputRecipe (new recipe) and EditRecipe (change existing recipe).

export type RecipePayload = {
    title: string;
    prep_time: string | null;
    description: string;
    instructions: string[];
    imageurls: string[];
    ingredients: Ingredient[];
};

// Rows carry a stable key so React can tell them apart.
type IngredientRow = Ingredient & { key: string };
type StepRow = { key: string; text: string };

let keyCounter = 0;
const newKey = () => `row-${keyCounter++}`;

const emptyIngredient = (recipe_id = 0): IngredientRow => ({ key: newKey(), ingredient_id: 0, recipe_id, amount: 0, unit: "", name: "" });
const emptyStep = (): StepRow => ({ key: newKey(), text: "" });

// Older recipes stored several steps in one array element separated by ";" (ViewRecipe splits the same way).
const toSteps = (instructions?: string[]): StepRow[] => {
    const steps = (instructions ?? []).join(";").split(";").map((s) => s.trim()).filter(Boolean);
    return steps.length ? steps.map((text) => ({ key: newKey(), text })) : [emptyStep()];
};

const toIngredientRows = (recipe?: Partial<Recipe>): IngredientRow[] => {
    const rows = (recipe?.ingredients ?? []).filter(Boolean).map((i) => ({ ...i, key: newKey() })); // LEFT JOIN can yield [null]
    return rows.length ? rows : [emptyIngredient(recipe?.recipe_id)];
};

/** POST/PUT a recipe with the JWT; reloads the page on success, throws with the backend message on failure. */
export async function submitRecipe(path: string, method: "POST" | "PUT", payload: RecipePayload) {
    const token = getToken(); // null (and removed from storage) once expired
    if (!token) {
        alert("Your session has expired, please log in again.");
        window.location.reload();
        return;
    }
    const apiUrl = process.env.REACT_APP_API_URL || "";
    const res = await fetch(`${apiUrl}${path}`, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
    });
    if (!res.ok) { // surface backend errors instead of silently reloading
        if (res.status === 401 || res.status === 403) clearToken(); // token rejected by the server
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Request failed (${res.status})`);
    }
    window.location.reload();
}

/** Textarea that grows with its content instead of scrolling inside a 2-line box. */
const AutoTextarea = (props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => {
    const ref = useRef<HTMLTextAreaElement>(null);
    useLayoutEffect(() => {
        const el = ref.current;
        if (!el) return;
        el.style.height = "auto";
        el.style.height = `${el.scrollHeight + 2}px`; // +2: top/bottom border
    }, [props.value]);
    return <textarea ref={ref} rows={1} className="textarea textarea-bordered text-base w-full resize-none overflow-hidden" {...props} />;
};

type Props = {
    heading: string;
    submitLabel: string;
    initial?: Partial<Recipe>;
    onSubmit: (payload: RecipePayload) => Promise<void>;
    onCancel?: () => void;
};

const RecipeForm = ({ heading, submitLabel, initial, onSubmit, onCancel }: Props) => {
    const [title, setTitle] = useState(initial?.title ?? "");
    const [prepTime, setPrepTime] = useState(initial?.prep_time ?? "");
    const [description, setDescription] = useState(initial?.description ?? "");
    const [image1, setImage1] = useState(initial?.imageurls?.[0] ?? "");
    const [image2, setImage2] = useState(initial?.imageurls?.[1] ?? "");
    const [ingredients, setIngredients] = useState<IngredientRow[]>(() => toIngredientRows(initial));
    const [steps, setSteps] = useState<StepRow[]>(() => toSteps(initial?.instructions));

    // ---- ingredient rows ----
    const updateIngredient = (index: number, patch: Partial<Ingredient>) =>
        setIngredients((rows) => rows.map((r, i) => (i === index ? { ...r, ...patch } : r)));
    const addIngredient = () => setIngredients((rows) => [...rows, emptyIngredient(initial?.recipe_id)]);
    const removeIngredient = (index: number) => setIngredients((rows) => rows.filter((_, i) => i !== index));

    // ---- instruction steps ----
    const updateStep = (index: number, text: string) =>
        setSteps((rows) => rows.map((r, i) => (i === index ? { ...r, text } : r)));
    const addStep = () => setSteps((rows) => [...rows, emptyStep()]);
    const removeStep = (index: number) => setSteps((rows) => rows.filter((_, i) => i !== index));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const cleanIngredients: Ingredient[] = ingredients
            .filter((i) => i.name.trim()) // drop empty rows
            .map(({ key, ...i }) => ({ ...i, name: i.name.trim(), unit: i.unit?.trim() || null }));
        const cleanSteps = steps.map((s) => s.text.trim()).filter(Boolean);

        if (!title.trim() || !cleanIngredients.length || !cleanSteps.length) { // Additional to backend check in index.js; for required attributes in Frontend
            alert("Please fill in all required fields");
            return;
        }

        const imageurls = [image1.trim(), image2.trim()].filter(Boolean);
        if (imageurls.some((url) => /[\s;,]/.test(url))) { // space, ; or , means more than one URL in a field
            alert("Please enter only one URL per image field");
            return;
        }

        try {
            await onSubmit({
                title: title.trim(),
                prep_time: prepTime.trim() || null,
                description: description.trim(),
                instructions: cleanSteps,
                imageurls,
                ingredients: cleanIngredients,
            });
        } catch (err: unknown) {
            console.error(err instanceof Error ? err.message : "Unknown error");
            alert(`Error saving recipe: ${err instanceof Error ? err.message : "Unknown error"}`);
        }
    };

    return (
        <article className="card bg-base-100 border border-base-300 shadow-lg max-w-3xl mx-auto">
            <form className="card-body" onSubmit={handleSubmit}>
                <h2 className="card-title text-secondary text-3xl">{heading}</h2>

                {/* Title and prep time side by side */}
                <h4 className="mt-4">Title | Preparation time</h4>
                <div className="grid gap-2 sm:grid-cols-[1fr_12rem]">
                    <input type="text" className="input input-bordered w-full" placeholder="Title" value={title}
                           onChange={(e) => setTitle(e.target.value)}
                    />
                    <input type="text" className="input input-bordered w-full" placeholder="Prep time (minutes)" value={prepTime}
                           onChange={(e) => setPrepTime(e.target.value)}
                    />
                </div>
                {/* Description */}
                <h4 className="mt-4">Description</h4>
                <textarea className="textarea textarea-bordered text-base w-full" placeholder="Description" value={description}
                          onChange={(e) => setDescription(e.target.value)}
                />
                {/* Image URLs: one URL per field; first is the cover */}
                <h4 className="mt-4">Image URLs</h4>
                <input type="text" className="input input-bordered w-full" placeholder="Image URL 1 (cover)" value={image1}
                       onChange={(e) => setImage1(e.target.value)}
                />
                <input type="text" className="input input-bordered w-full" placeholder="Image URL 2" value={image2}
                       onChange={(e) => setImage2(e.target.value)}
                />

                {/* Ingredients: one row each (amount | unit | name); empty rows are ignored on save */}
                <h4 className="mt-4">Ingredients</h4>
                {ingredients.map((row, index) => (
                    <div key={row.key} className="flex gap-2">
                        <input type="number" className="input input-bordered w-24" placeholder="Amount" value={row.amount || ""}
                               onChange={(e) => updateIngredient(index, { amount: Number(e.target.value) })}
                        />
                        <input type="text" className="input input-bordered w-28" placeholder="Unit" value={row.unit ?? ""}
                               onChange={(e) => updateIngredient(index, { unit: e.target.value })}
                        />
                        <input type="text" className="input input-bordered flex-1 min-w-0" placeholder="Ingredient Name" value={row.name}
                               onChange={(e) => updateIngredient(index, { name: e.target.value })}
                        />
                        <button type="button" className="btn btn-ghost btn-square" title="Remove ingredient" onClick={() => removeIngredient(index)}>✕</button>
                    </div>
                ))}
                <button type="button" onClick={addIngredient} className="btn btn-secondary btn-sm self-start">
                    Add Ingredient
                </button>

                {/* Instructions: one box per step*/}
                <h4 className="mt-4">Instructions</h4>
                {steps.map((step, index) => (
                    <div key={step.key} className="flex gap-2 items-start">
                        <span className="w-6 mt-3 text-right opacity-60">{index + 1}.</span>
                        <AutoTextarea placeholder={`Step ${index + 1}`} value={step.text}
                                      onChange={(e) => updateStep(index, e.target.value)}
                        />
                        <button type="button" className="btn btn-ghost btn-square" title="Remove step" onClick={() => removeStep(index)}>✕</button>
                    </div>
                ))}
                <button type="button" onClick={addStep} className="btn btn-secondary btn-sm self-start">
                    Add Step
                </button>

                <div className="card-actions justify-end mt-4">
                    {onCancel && <button type="button" className="btn" onClick={onCancel}>Close</button>}
                    <button className="btn btn-primary">{submitLabel}</button>
                </div>
            </form>
        </article>
    );
};

export default RecipeForm;
