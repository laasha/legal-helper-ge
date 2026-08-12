import React from 'react';
import { useI18n } from '../hooks/useI18n.ts';

const HeroComponent: React.FC = () => {
    const { t } = useI18n();
    return (
        <section className="text-center pt-12 pb-8 sm:pt-16 sm:pb-12">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-800 dark:text-white tracking-tight">
                {t('hero_title_part1')} <span className="text-indigo-600 dark:text-indigo-500">{t('hero_title_part2_highlight')}</span>
            </h1>
            <p className="mt-4 max-w-3xl mx-auto text-lg text-gray-500 dark:text-gray-400">
                {t('hero_description_v3')}
            </p>
        </section>
    );
};

export const Hero = React.memo(HeroComponent);