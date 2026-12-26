import { ArrowRight, Download } from 'lucide-react';

// image and download files live in client/public
export interface Detail {
    title: string;
    description: string;
    link?: { label: string; url: string };
    image?: string;
    downloads?: { label: string; file: string }[];
}

const EntryDetail = ({ title, description, link, image, downloads }: Detail) => {
    return (
        <div className="card image-full border border-base-300 rounded-lg shadow-sm dark:border-none before:!rounded-lg before:!bg-base-100 dark:before:!bg-neutral">
            <figure className="relative">
                {image && <img src={image} alt="" className="absolute inset-0 h-full w-full" />}
            </figure>
            <div className="card-body gap-1 p-3 text-sm !text-base-content dark:!text-neutral-content [overflow-wrap:anywhere]">
                <h3 className="card-title text-sm font-normal">{title}</h3>
                <p className="font-light">{description}</p>
                {(link || downloads) && (
                    <div className="card-actions items-center justify-end gap-1">
                        {link && (
                            <a href={link.url} target="_blank" rel="noopener noreferrer" className="link link-primary link-hover mr-auto inline-flex items-center gap-1">
                                <ArrowRight size={14} />
                                {link.label}
                            </a>
                        )}
                        {downloads?.map((download) => (
                            <a key={download.file} href={download.file} download className="btn btn-primary btn-xs">
                                <Download size={12} />
                                {download.label}
                            </a>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default EntryDetail;
