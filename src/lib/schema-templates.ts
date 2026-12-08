/**
 * Templates de Schema.org JSON-LD para las guías
 * Genera structured data válido para Article, HowTo, FAQPage
 */

import type { GuiaCompleta } from './schema-types';

export function buildArticleSchema(guia: GuiaCompleta): Record<string, unknown> {
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guia.tituloSEO,
    description: guia.resumen,
    image: guia.imagenPortada?.url,
    author: {
      '@type': 'Person',
      name: 'Juan Pérez García',
      url: 'https://wiiki-3d.com/autor/',
      sameAs: [
        'https://linkedin.com/in/juanperezg',
        'https://github.com/juanperezg',
        'https://youtube.com/@printelite3d',
        'https://instagram.com/printelite3d'
      ],
      credential: 'Ingeniero Mecánico • 7 años FDM • 5 años I+D industrial',
      worksFor: {
        '@type': 'Organization',
        name: 'wiiki-3d',
        url: 'https://wiiki-3d.com'
      }
    },
    publisher: {
      '@type': 'Organization',
      name: 'wiiki-3d',
      logo: {
        '@type': 'ImageObject',
        url: 'https://wiiki-3d.com/icon-512.png'
      }
    },
    datePublished: guia.fechaCreacion,
    dateModified: guia.ultimaActualizacion,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://wiiki-3d.com${guia.path}`
    },
    inLanguage: 'es-ES',
    isFamilyFriendly: true,
    keywords: guia.tags.join(', '),
    articleSection: guia.cluster
  };

  // Añadir HowTo si la guía tiene pasos accionables
  if (guia.tieneHowTo && guia.pasos && guia.pasos.length > 0) {
    schema.hasPart = buildHowToSchema(guia);
  }

  // Añadir FAQ si la guía tiene FAQs
  if (guia.faqs && guia.faqs.length > 0) {
    const faqSchema = buildFAQSchema(guia.faqs);
    if (schema.hasPart) {
      schema.hasPart = { ...schema.hasPart, ...faqSchema };
    } else {
      schema.hasPart = faqSchema;
    }
  }

  return schema;
}

function buildHowToSchema(guia: GuiaCompleta): Record<string, unknown> {
  return {
    '@type': 'HowTo',
    name: `Cómo solucionar ${guia.sintoma}`,
    description: guia.resumen,
    image: guia.imagenPortada?.url,
    estimatedCost: guia.costoEstimado ? {
      '@type': 'MonetaryAmount',
      currency: 'EUR',
      value: guia.costoEstimado
    } : undefined,
    supply: guia.herramientas?.map(h => ({
      '@type': 'HowToSupply',
      name: h.nombre
    })) || [],
    tool: guia.herramientas?.map(h => ({
      '@type': 'HowToTool',
      name: h.nombre
    })) || [],
    step: guia.pasos?.map((paso, i) => ({
      '@type': 'HowToStep',
      position: i + 1,
      name: paso.titulo,
      text: paso.descripcion,
      image: paso.imagen,
      url: `https://wiiki-3d.com${guia.path}#paso-${i + 1}`
    })) || [],
    totalTime: guia.tiempoEstimado ? `PT${guia.tiempoEstimado}M` : undefined
  };
}

export function buildFAQSchema(faqs: Array<{ pregunta: string; respuesta: string }>): Record<string, unknown> {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map(f => ({
      '@type': 'Question',
      name: f.pregunta,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.respuesta
      }
    }))
  };
}

export function buildBreadcrumbSchema(path: string): Record<string, unknown> {
  const parts = path.split('/').filter(Boolean);
  const items = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Inicio',
      item: 'https://wiiki-3d.com/'
    }
  ];

  let currentPath = '';
  parts.forEach((part, index) => {
    currentPath += `/${part}`;
    items.push({
      '@type': 'ListItem',
      position: index + 2,
      name: part === 'wiki' ? 'Wiki 3D' : part.replace(/-/g, ' '),
      item: `https://wiiki-3d.com${currentPath}/`
    });
  });

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items
  };
}

export function buildOrganizationSchema(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'wiiki-3d',
    url: 'https://wiiki-3d.com',
    logo: 'https://wiiki-3d.com/icon-512.png',
    sameAs: [
      'https://linkedin.com/in/juanperezg',
      'https://github.com/juanperezg',
      'https://youtube.com/@printelite3d',
      'https://instagram.com/printelite3d'
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+34-000-000-000',
      contactType: 'customer service',
      availableLanguage: ['Spanish'],
      email: 'contacto@wiiki-3d.com'
    }
  };
}

export function buildWebSiteSchema(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'wiiki-3d',
    url: 'https://wiiki-3d.com',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: 'https://wiiki-3d.com/wiki/?q={search_term_string}'
      },
      'query-input': 'required name=search_term_string'
    }
  };
}