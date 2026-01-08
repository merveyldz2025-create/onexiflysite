import React from 'react';

const About = () => {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl" data-testid="about-page">
      <div className="glass-card p-8">
        <h1 className="text-4xl font-bold mb-8 text-center bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
          Hakkımızda
        </h1>
        
        <div className="space-y-6 text-slate-300 leading-relaxed">
          <p>
            OneXifly, yetişkin bireylerin kendilerine ait profilleri güvenli ve şeffaf bir ortamda sergileyebilmeleri amacıyla oluşturulmuş bir dijital platformdur. Platformumuz, kullanıcıların farklı profilleri inceleyebileceği, içerik üreticileri hakkında genel bilgilere ulaşabileceği ve profil sahipleriyle doğrudan iletişime geçebileceği bir vitrin görevi görür.
          </p>
          
          <p>
            OneXifly üzerinde yer alan her profil, platform kuralları çerçevesinde yayınlanır ve kullanıcı güvenliği ön planda tutularak yönetilir. Profil sahipleri, kendi bilgilerini ve iletişim kanallarını diledikleri şekilde belirler; OneXifly bu iletişim süreçlerinin tarafı değildir. Platformumuz, profiller ile ziyaretçiler arasında gerçekleşen birebir iletişim ve etkileşimlere müdahale etmez.
          </p>
          
          <p>
            Sitemizde yer alan "Kimlik Onaylı" ibaresi, ilgili profilin doğrulama sürecinden geçtiğini ve platform standartlarına uygun olduğunu belirtir. Bu doğrulama, kullanıcılar için ek bir güven unsuru oluşturmayı amaçlar. OneXifly, sahte profillerin ve kötüye kullanımın önüne geçmek adına düzenli denetimler gerçekleştirir ve gerekli gördüğü durumlarda profilleri yayından kaldırma hakkını saklı tutar.
          </p>
          
          <p>
            OneXifly bir ödeme altyapısı sunmaz. Platform üzerinde herhangi bir ödeme alınmaz veya aracılık edilmez. Tüm içerikler, hizmetler ve özel paylaşımlar tamamen profil sahiplerinin inisiyatifindedir. Ziyaretçiler ile profil sahipleri arasındaki olası anlaşmalar, görüşmeler veya işlemler OneXifly'nin sorumluluk alanı dışındadır.
          </p>
          
          <p>
            Amacımız, kullanıcıların kendilerini güvende hissedebileceği, şeffaf ve düzenli bir dijital ortam oluşturmaktır. OneXifly; gizliliğe, kişisel alanlara ve kullanıcı tercihine saygı duyar. Platformda yer alan tüm içerikler, yürürlükteki yasal düzenlemeler ve site politikaları doğrultusunda yayınlanmaktadır.
          </p>
          
          <p>
            Her türlü soru, öneri veya genel destek talepleriniz için site genelinde yer alan Destek Hattı üzerinden bizimle iletişime geçebilirsiniz. OneXifly, kullanıcı deneyimini sürekli geliştirmeyi ve daha güvenilir bir platform sunmayı hedeflemektedir.
          </p>
        </div>
      </div>
    </div>
  );
};

export default About;