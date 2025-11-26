import { useTranslations } from 'next-intl';

export function BlogHeader() {
  const t = useTranslations('blog');

  return (
    <div className="mb-12 text-center">
      <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl mb-4">
        {t('title')}
      </h1>
      <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
        {t('description')}
      </p>
    </div>
  );
}