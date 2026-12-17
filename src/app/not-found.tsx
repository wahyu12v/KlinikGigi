import { PetaGigi } from '@/components/peta-gigi'
import { Kerangka } from '@/components/situs/kerangka'
import { ButtonLink } from '@/components/ui'

export default function NotFound() {
  return (
    <Kerangka>
      <div className="mx-auto flex max-w-[1080px] flex-col items-center gap-10 px-6 py-14 md:flex-row md:gap-20 md:py-20">
        <div className="flex-1">
          <h1 className="judul-utama">Halaman ini tidak ada</h1>
          <p className="mt-3 text-lg text-mute">Alamatnya mungkin salah ketik atau halamannya sudah dipindahkan. Janji temu Anda tidak terpengaruh.</p>
          <div className="mt-7 flex flex-wrap gap-3"><ButtonLink href="/">Kembali ke Beranda</ButtonLink><ButtonLink href="/janji-saya" look="garis">Cek Janji Saya</ButtonLink></div>
        </div>
        <PetaGigi value={[11]} width={280} className="max-md:w-44" />
      </div>
    </Kerangka>
  )
}
