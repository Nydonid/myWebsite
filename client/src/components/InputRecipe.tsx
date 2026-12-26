import RecipeForm, { submitRecipe } from "./RecipeForm";

const InputRecipe = () => (
    <RecipeForm
        heading="New Recipe Upload"
        submitLabel="Add"
        onSubmit={(payload) => submitRecipe("/api/recipes", "POST", payload)}
    />
);

export default InputRecipe;
