export type Language = 'en' | 'tr';

export const content = {
  en: {
    // Header
    header: {
      nav: {
        solutions: 'Solutions',
        howItWorks: 'How it works',
        pricing: 'Pricing',
        forCarriers: 'For carriers',
        faq: 'FAQ',
      },
      cta: 'Get started',
      languageLabel: 'Switch to Turkish',
    },

    // Hero
    hero: {
      shippers: {
        title: 'Ship smarter,',
        titleHighlight: 'not harder',
        subtitle:
          'Connect with verified carriers instantly. Get competitive quotes, track in real-time, and pay securely with escrow protection.',
        primaryCta: 'Get a quote',
        secondaryCta: 'Watch demo',
      },
      carriers: {
        title: 'Grow your fleet,',
        titleHighlight: 'maximize earnings',
        subtitle:
          'Access quality shipments from verified shippers. Set your rates, manage bookings, and get paid fast with secure escrow.',
        primaryCta: 'Become a carrier',
        secondaryCta: 'Learn more',
      },
      tabs: {
        shippers: 'Shippers',
        carriers: 'Carriers',
      },
      badges: {
        kvkk: 'KVKK Compliant',
        pci: 'PCI-DSS Level 1',
        ssl: 'SSL Secured',
      },
      imageAlt: 'Lojis platform dashboard showing real-time tracking and shipment management',
    },

    // How It Works
    howItWorks: {
      title: 'How it works',
      subtitle: 'Get your shipment moving in three simple steps',
      steps: [
        {
          title: 'Post shipment',
          description: 'Enter pickup and delivery details to get instant quotes',
        },
        {
          title: 'Compare & choose',
          description: 'Review carrier profiles, ratings, and pricing',
        },
        {
          title: 'Track to delivery',
          description: 'Monitor real-time location and delivery status',
        },
      ],
    },

    // Features
    features: {
      title: 'Why choose Lojis',
      subtitle: 'Built for modern logistics with enterprise-grade security and transparency',
      items: [
        {
          title: 'Escrow & safe payouts',
          description:
            'Your payment is held securely until delivery is confirmed. Full protection for both parties.',
        },
        {
          title: 'Live tracking & ETA',
          description:
            'Real-time GPS tracking, geofencing alerts, and accurate delivery time estimates.',
        },
        {
          title: 'Verified carriers',
          description:
            'All carriers undergo background checks, insurance verification, and quality audits.',
        },
        {
          title: 'Transparent pricing',
          description:
            'No hidden fees. See all costs upfront including fuel surcharges and extras.',
        },
      ],
      modes: {
        title: 'Full-spectrum logistics coverage',
        description:
          'From full truckload to specialized transport, we support all major shipping modes with qualified carriers ready to serve your needs.',
        badges: ['FTL', 'LTL', 'Courier', 'Reefer', 'ADR', 'Palletized'],
        imageAlt: 'Various transport modes including trucks, vans, and specialized vehicles',
      },
    },

    // Pricing
    pricing: {
      title: 'Simple, transparent pricing',
      subtitle: 'No hidden fees. Pay only for successful deliveries.',
      cardTitle: 'Standard plan',
      cardDescription: 'For all shippers and carriers',
      rows: [
        { label: 'Platform fee', value: '10% (min ₺100)', description: 'Per completed shipment' },
        { label: 'Fuel surcharge', value: 'Variable', description: 'Based on current rates' },
        { label: 'Demurrage', value: '₺50/hour', description: 'After 2-hour grace period' },
        { label: 'Payout window', value: '72 hours', description: 'After proof of delivery' },
        { label: 'Dispute resolution', value: 'Free', description: 'Up to 14 days post-delivery' },
      ],
      disclaimer:
        '* All prices exclude VAT. Volume discounts available for enterprise accounts. Contact',
      disclaimerLink: 'sales@lojis.com',
      disclaimerEnd: 'for custom pricing.',
    },

    // Tracking
    tracking: {
      title: 'Stay in control with live tracking',
      subtitle:
        'Full visibility from pickup to delivery. Know exactly where your shipment is at all times with our advanced tracking technology.',
      features: [
        'Real-time GPS location updates every 5 minutes',
        'Geofencing alerts for pickup and delivery zones',
        'Automatic ETA recalculation based on traffic',
        'Driver contact info and in-app messaging',
        'Proof of delivery with photo verification',
      ],
      imageAlt: 'Live tracking dashboard showing shipment location on map',
    },

    // Testimonials
    testimonials: {
      title: 'Trusted by industry leaders',
      subtitle: 'Join thousands of shippers and carriers who have transformed their logistics',
      items: [
        {
          name: 'Mehmet Yılmaz',
          role: 'Logistics Manager, ABC Trading',
          quote:
            'Lojis reduced our shipping costs by 25% while improving delivery times. The escrow system gives us complete peace of mind.',
        },
        {
          name: 'Ayşe Demir',
          role: 'Fleet Owner, Demir Transport',
          quote:
            'As a carrier, I love the transparent pricing and fast payouts. No more chasing invoices – payments are automatic and reliable.',
        },
        {
          name: 'Can Özkan',
          role: 'Supply Chain Director, XYZ Corp',
          quote:
            'The real-time tracking and carrier verification features are game-changers. We have eliminated all delivery disputes since switching.',
        },
      ],
      logosTitle: 'Trusted by leading companies',
    },

    // FAQ
    faq: {
      title: 'Frequently asked questions',
      subtitle: 'Everything you need to know about using Lojis',
      items: [
        {
          question: 'How does escrow payment work?',
          answer:
            'When you book a shipment, payment is held securely in escrow. The carrier receives payment 72 hours after submitting proof of delivery (POD). If there is a dispute, funds remain in escrow until resolution.',
        },
        {
          question: 'Can I cancel a shipment after booking?',
          answer:
            'Yes, cancellations are free up to 24 hours before pickup. Cancellations within 24 hours incur a 20% fee to compensate the carrier for preparation costs.',
        },
        {
          question: 'What insurance coverage is included?',
          answer:
            'All shipments include basic liability coverage up to ₺10,000. You can purchase additional cargo insurance up to ₺500,000 for 2% of the declared value.',
        },
        {
          question: 'How do I get invoices for my shipments?',
          answer:
            'E-invoices are automatically generated and sent to your registered email within 2 hours of delivery confirmation. You can also download them anytime from your dashboard.',
        },
        {
          question: 'When do carriers get paid?',
          answer:
            'Carriers receive payment automatically 72 hours after submitting valid proof of delivery (POD), provided no disputes are raised. Payments are transferred directly to your registered bank account.',
        },
        {
          question: 'How is my data protected?',
          answer:
            'We are fully compliant with KVKK (Turkish GDPR) and EU GDPR. All data is encrypted at rest and in transit using TLS 1.3. We never sell or share your data with third parties without explicit consent.',
        },
        {
          question: 'What if a shipment is damaged or lost?',
          answer:
            'Report any damage or loss within 48 hours via your dashboard. Our dispute resolution team will investigate, request evidence, and issue a resolution within 5-7 business days. Valid claims are covered by insurance.',
        },
        {
          question: 'Do you support international shipping?',
          answer:
            'Currently we operate within Turkey and neighboring countries (Bulgaria, Greece). International expansion to EU markets is planned for Q3 2025.',
        },
      ],
    },

    // CTA Band
    cta: {
      title: 'Ready to transform your logistics?',
      subtitle:
        'Join thousands of shippers and carriers who save time and money with Lojis. Get started in minutes—no contracts, no commitments.',
      shipperButton: "I'm a Shipper",
      carrierButton: "I'm a Carrier",
    },

    // Footer
    footer: {
      description:
        'Smart logistics marketplace connecting shippers with verified carriers across Turkey.',
      company: {
        title: 'Company',
        about: 'About us',
        careers: 'Careers',
        press: 'Press Kit',
        contact: 'Contact',
      },
      legal: {
        title: 'Legal',
        terms: 'Terms of Service',
        privacy: 'Privacy Policy',
        kvkk: 'KVKK / GDPR',
        cookies: 'Cookie Policy',
      },
      resources: {
        title: 'Resources',
        help: 'Help Center',
        api: 'API Docs',
        blog: 'Blog',
      },
      copyright: 'Lojis. All rights reserved.',
      languageLabel: 'Switch to Turkish',
    },
  },

  tr: {
    // Header
    header: {
      nav: {
        solutions: 'Çözümler',
        howItWorks: 'Nasıl çalışır',
        pricing: 'Fiyatlandırma',
        forCarriers: 'Taşıyıcılar için',
        faq: 'SSS',
      },
      cta: 'Başlayın',
      languageLabel: 'Switch to English',
    },

    // Hero
    hero: {
      shippers: {
        title: 'Daha akıllı,',
        titleHighlight: 'daha kolay taşıyın',
        subtitle:
          'Doğrulanmış taşıyıcılarla anında bağlantı kurun. Rekabetçi teklifler alın, gerçek zamanlı takip edin ve emanet korumasıyla güvenle ödeme yapın.',
        primaryCta: 'Teklif alın',
        secondaryCta: 'Demo izleyin',
      },
      carriers: {
        title: 'Filonuzu büyütün,',
        titleHighlight: 'kazancınızı artırın',
        subtitle:
          'Doğrulanmış göndericilerden kaliteli gönderilere erişin. Fiyatlarınızı belirleyin, rezervasyonlarınızı yönetin ve güvenli emanet ile hızlı ödeme alın.',
        primaryCta: 'Taşıyıcı olun',
        secondaryCta: 'Daha fazla bilgi',
      },
      tabs: {
        shippers: 'Göndericiler',
        carriers: 'Taşıyıcılar',
      },
      badges: {
        kvkk: 'KVKK Uyumlu',
        pci: 'PCI-DSS Seviye 1',
        ssl: 'SSL Güvenli',
      },
      imageAlt: 'Gerçek zamanlı takip ve gönderi yönetimini gösteren Lojis platform panosu',
    },

    // How It Works
    howItWorks: {
      title: 'Nasıl çalışır',
      subtitle: 'Gönderinizi üç basit adımda yola çıkarın',
      steps: [
        {
          title: 'Gönderi oluştur',
          description: 'Teslimat detaylarını girin ve anında teklif alın',
        },
        {
          title: 'Karşılaştır ve seç',
          description: 'Taşıyıcı profillerini, puanları ve fiyatları inceleyin',
        },
        {
          title: 'Teslimata kadar takip et',
          description: 'Gerçek zamanlı konum ve teslimat durumunu izleyin',
        },
      ],
    },

    // Features
    features: {
      title: 'Neden Lojis seçmelisiniz',
      subtitle: 'Kurumsal düzeyde güvenlik ve şeffaflıkla modern lojistik için tasarlandı',
      items: [
        {
          title: 'Emanet ve güvenli ödemeler',
          description:
            'Ödemeniz teslimat onaylanana kadar güvenle emanette tutulur. Her iki taraf için tam koruma.',
        },
        {
          title: 'Canlı takip ve tahmini varış',
          description:
            'Gerçek zamanlı GPS takibi, coğrafi çit uyarıları ve doğru teslimat süresi tahminleri.',
        },
        {
          title: 'Doğrulanmış taşıyıcılar',
          description:
            'Tüm taşıyıcılar geçmiş kontrolü, sigorta doğrulaması ve kalite denetiminden geçer.',
        },
        {
          title: 'Şeffaf fiyatlandırma',
          description:
            'Gizli ücret yok. Yakıt ek ücretleri ve ekstralar dahil tüm maliyetleri önceden görün.',
        },
      ],
      modes: {
        title: 'Tam kapsamlı lojistik çözümü',
        description:
          'Tam kamyon yükünden özel taşımacılığa kadar, ihtiyaçlarınıza hizmet etmeye hazır kalifiye taşıyıcılarla tüm önemli nakliye türlerini destekliyoruz.',
        badges: ['FTL', 'LTL', 'Kurye', 'Soğutmalı', 'ADR', 'Paletli'],
        imageAlt: 'Kamyonlar, minibüsler ve özel araçlar dahil çeşitli nakliye türleri',
      },
    },

    // Pricing
    pricing: {
      title: 'Basit, şeffaf fiyatlandırma',
      subtitle: 'Gizli ücret yok. Sadece başarılı teslimatlar için ödeme yapın.',
      cardTitle: 'Standart plan',
      cardDescription: 'Tüm göndericiler ve taşıyıcılar için',
      rows: [
        {
          label: 'Platform ücreti',
          value: '%10 (min ₺100)',
          description: 'Tamamlanan gönderi başına',
        },
        { label: 'Yakıt ek ücreti', value: 'Değişken', description: 'Güncel oranlara göre' },
        {
          label: 'Bekleme ücreti',
          value: '₺50/saat',
          description: '2 saatlik yetkisiz süre sonrası',
        },
        { label: 'Ödeme süresi', value: '72 saat', description: 'Teslimat kanıtı sonrası' },
        {
          label: 'Uyuşmazlık çözümü',
          value: 'Ücretsiz',
          description: 'Teslimat sonrası 14 güne kadar',
        },
      ],
      disclaimer:
        '* Tüm fiyatlar KDV hariçtir. Kurumsal hesaplar için hacim indirimleri mevcuttur.',
      disclaimerLink: 'sales@lojis.com',
      disclaimerEnd: 'adresinden özel fiyatlandırma için iletişime geçin.',
    },

    // Tracking
    tracking: {
      title: 'Canlı takip ile kontrolü elinizde tutun',
      subtitle:
        'Alımdan teslimata kadar tam görünürlük. Gelişmiş takip teknolojimizle gönderinizin her zaman tam olarak nerede olduğunu bilin.',
      features: [
        'Her 5 dakikada bir gerçek zamanlı GPS konum güncellemeleri',
        'Alım ve teslimat bölgeleri için coğrafi çit uyarıları',
        'Trafiğe göre otomatik tahmini varış yeniden hesaplama',
        'Sürücü iletişim bilgileri ve uygulama içi mesajlaşma',
        'Fotoğraf doğrulamalı teslimat kanıtı',
      ],
      imageAlt: 'Harita üzerinde gönderi konumunu gösteren canlı takip panosu',
    },

    // Testimonials
    testimonials: {
      title: 'Sektör liderlerinin güvendiği',
      subtitle: 'Lojistiklerini dönüştüren binlerce gönderici ve taşıyıcıya katılın',
      items: [
        {
          name: 'Mehmet Yılmaz',
          role: 'Lojistik Müdürü, ABC Trading',
          quote:
            'Lojis, teslimat sürelerini iyileştirirken nakliye maliyetlerimizi %25 azalttı. Emanet sistemi bize tam bir gönül rahatlığı veriyor.',
        },
        {
          name: 'Ayşe Demir',
          role: 'Filo Sahibi, Demir Nakliyat',
          quote:
            'Bir taşıyıcı olarak şeffaf fiyatlandırmayı ve hızlı ödemeleri çok seviyorum. Artık fatura peşinde koşmaya gerek yok – ödemeler otomatik ve güvenilir.',
        },
        {
          name: 'Can Özkan',
          role: 'Tedarik Zinciri Direktörü, XYZ Corp',
          quote:
            'Gerçek zamanlı takip ve taşıyıcı doğrulama özellikleri oyun değiştirici. Geçiş yaptığımızdan beri tüm teslimat anlaşmazlıklarını ortadan kaldırdık.',
        },
      ],
      logosTitle: 'Önde gelen şirketlerin güveni',
    },

    // FAQ
    faq: {
      title: 'Sıkça sorulan sorular',
      subtitle: 'Lojis kullanımı hakkında bilmeniz gereken her şey',
      items: [
        {
          question: 'Emanet ödemesi nasıl çalışır?',
          answer:
            'Bir gönderi rezervasyonu yaptığınızda, ödeme güvenli bir şekilde emanette tutulur. Taşıyıcı, teslimat kanıtını (POD) gönderdikten 72 saat sonra ödemeyi alır. Bir anlaşmazlık olursa, fonlar çözüm bulunana kadar emanette kalır.',
        },
        {
          question: 'Rezervasyon yaptıktan sonra iptal edebilir miyim?',
          answer:
            'Evet, alımdan 24 saat öncesine kadar yapılan iptaller ücretsizdir. 24 saat içinde yapılan iptaller, taşıyıcıyı hazırlık maliyetleri için tazmin etmek üzere %20 ücrete tabidir.',
        },
        {
          question: 'Hangi sigorta kapsamı dahildir?',
          answer:
            'Tüm gönderiler 10.000 TL ye kadar temel sorumluluk sigortası içerir. Beyan edilen değerin yüzde 2 si karşılığında 500.000 TL ye kadar ek kargo sigortası satın alabilirsiniz.',
        },
        {
          question: 'Gönderilerim için faturaları nasıl alabilirim?',
          answer:
            'E-faturalar otomatik olarak oluşturulur ve teslimat onayından sonraki 2 saat içinde kayıtlı e-posta adresinize gönderilir. Ayrıca panelinizden istediğiniz zaman indirebilirsiniz.',
        },
        {
          question: 'Taşıyıcılar ne zaman ödeme alır?',
          answer:
            'Taşıyıcılar, anlaşmazlık bildirilmemesi koşuluyla geçerli teslimat kanıtını (POD) gönderdikten 72 saat sonra otomatik olarak ödeme alır. Ödemeler doğrudan kayıtlı banka hesabınıza aktarılır.',
        },
        {
          question: 'Verilerim nasıl korunuyor?',
          answer:
            'KVKK (Türk GDPR) ve AB GDPR ile tam uyumluyuz. Tüm veriler TLS 1.3 kullanılarak hem dinlenme hem de aktarım sırasında şifrelenir. Açık izniniz olmadan verilerinizi asla satmaz veya üçüncü taraflarla paylaşmayız.',
        },
        {
          question: 'Gönderi hasar görürse veya kaybolursa ne olur?',
          answer:
            'Hasarı veya kaybı panelinizden 48 saat içinde bildirin. Uyuşmazlık çözüm ekibimiz soruşturma yapacak, kanıt isteyecek ve 5-7 iş günü içinde bir çözüm sunacaktır. Geçerli talepler sigorta kapsamındadır.',
        },
        {
          question: 'Uluslararası gönderileri destekliyor musunuz?',
          answer:
            'Şu anda Türkiye ve komşu ülkelerde (Bulgaristan, Yunanistan) faaliyet gösteriyoruz. AB pazarlarına uluslararası genişleme 2025 yılı 3. çeyreği için planlanmıştır.',
        },
      ],
    },

    // CTA Band
    cta: {
      title: 'Lojistiğinizi dönüştürmeye hazır mısınız?',
      subtitle:
        'Lojis ile zaman ve para tasarrufu yapan binlerce gönderici ve taşıyıcıya katılın. Dakikalar içinde başlayın—sözleşme yok, taahhüt yok.',
      shipperButton: 'Göndericiyim',
      carrierButton: 'Taşıyıcıyım',
    },

    // Footer
    footer: {
      description:
        'Türkiye genelinde göndericileri doğrulanmış taşıyıcılarla buluşturan akıllı lojistik platformu.',
      company: {
        title: 'Şirket',
        about: 'Hakkımızda',
        careers: 'Kariyer',
        press: 'Basın Kiti',
        contact: 'İletişim',
      },
      legal: {
        title: 'Yasal',
        terms: 'Hizmet Koşulları',
        privacy: 'Gizlilik Politikası',
        kvkk: 'KVKK / GDPR',
        cookies: 'Çerez Politikası',
      },
      resources: {
        title: 'Kaynaklar',
        help: 'Yardım Merkezi',
        api: 'API Dökümanları',
        blog: 'Blog',
      },
      copyright: 'Lojis. Tüm hakları saklıdır.',
      languageLabel: 'Switch to English',
    },
  },
} as const;

export type Content = typeof content.en;
