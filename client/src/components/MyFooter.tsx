import {Link} from "react-router-dom";

const meme = "w-64 transition duration-500 "
    + "mix-blend-multiply dark:mix-blend-screen " // hides the image background (white in light mode, black in dark mode)
    + "dark:invert dark:hue-rotate-180 dark:saturate-200 " // night version: white text, colors stay blue/green
    + "group-hover:opacity-40 hover:!opacity-100 hover:animate-build"; // hovered meme builds itself up, the others dim

function MyFooter() {
    return (
        <footer className="flex w-full flex-col items-center bg-base-200 p-4">
            <figure className="text-center">
                <div className="group flex flex-wrap items-end justify-center gap-4">
                    <img src="/meme-waterfall.png" alt="meme waterfall" className={meme}/>
                    <img src="/meme-agile.png" alt="meme agile" className={meme}/>
                    <img src="/meme-ai.png" alt="meme ai" className={meme}/>
                </div>
                <figcaption className="mt-2 text-sm opacity-50">This website was built with the help of AI</figcaption>
            </figure>
            <Link to="/" className="m-4 opacity-50">MATTIA</Link>
        </footer>
    )
}

export default MyFooter;
