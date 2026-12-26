import React, { Fragment, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Recipe } from "../RecipeInterface";
import RecipeForm, { submitRecipe } from "./RecipeForm";

const EditRecipe = ({ recipe }: { recipe: Recipe }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [full, setFull] = useState<Recipe | null>(null);
    const [loadError, setLoadError] = useState<string | null>(null);

    // The list endpoint (GET /recipes) only returns recipe_id, title, prep_time, imageurls,
    // so description/instructions/ingredients are missing from the `recipe` prop.
    // Fetch the full recipe when the modal opens.
    useEffect(() => {
        if (!isOpen) return;
        let cancelled = false;
        setFull(null);
        setLoadError(null);
        (async () => {
            try {
                const apiUrl = process.env.REACT_APP_API_URL || "";
                const res = await fetch(`${apiUrl}/api/recipes/${recipe.recipe_id}`);
                if (!res.ok) throw new Error(`Request failed (${res.status})`);
                const data: Recipe = await res.json();
                if (!cancelled) setFull(data);
            } catch (err: unknown) {
                if (!cancelled) setLoadError(err instanceof Error ? err.message : "Unknown error");
            }
        })();
        return () => { cancelled = true; };
    }, [isOpen, recipe.recipe_id]);

    const close = () => setIsOpen(false);

    return (
        <Fragment>
            <button type="button" className="btn btn-warning me-2" onClick={() => setIsOpen(true)}>
                Edit
            </button>
            {isOpen && createPortal( // portal: escape the card's styles/stacking context
                <div className="fixed inset-0 z-50 bg-black/60 overflow-y-auto overscroll-contain p-4">
                    <div className="my-8">
                        {full ? (
                            <RecipeForm
                                key={full.recipe_id}
                                heading="Edit Recipe"
                                submitLabel="Save"
                                initial={full}
                                onCancel={close}
                                onSubmit={(payload) => submitRecipe(`/api/recipes/${recipe.recipe_id}`, "PUT", payload)}
                            />
                        ) : (
                            <div className="card bg-base-100 border border-base-300 max-w-3xl mx-auto card-body items-center text-center">
                                {loadError ? (
                                    <>
                                        <p className="text-error">Could not load recipe: {loadError}</p>
                                        <button type="button" className="btn btn-ghost" onClick={close}>Close</button>
                                    </>
                                ) : (
                                    <span className="loading loading-spinner loading-lg" aria-label="Loading recipe" />
                                )}
                            </div>
                        )}
                    </div>
                </div>,
                document.body
            )}
        </Fragment>
    );
};

export default EditRecipe;
