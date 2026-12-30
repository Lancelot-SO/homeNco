import logo from '../assets/icons/logo-sign-in.svg'

// Frame of the signed-out admin screens: brand photo panel beside a short form.
// `before` sits above the logo (the "Back to sign in" link).
function AuthLayout({ image, before, gap = 'gap-[18px]', children }) {
  return (
    <div className="flex min-h-screen bg-white leading-[normal]">
      <title>Admin sign in · HOME &amp; CO.</title>
      <div className="relative hidden w-[44%] max-w-[760px] shrink-0 flex-col justify-end gap-4 overflow-hidden p-10 lg:flex xl:p-16">
        <img src={image} alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-b from-[#3d15050d] via-[#3d150540] via-45% to-[#3d1505f2]" />
        <p className="relative text-[14px] leading-[1.5] font-semibold text-[#b3b3b3]">HOME &amp; CO. Admin</p>
        <p className="relative max-w-[520px] text-[32px] leading-[1.15] font-semibold tracking-[-0.015em] text-white xl:text-[40px]">HOME &amp; CO., Nev Gray and Miss Keela in one admin.</p>
        <p className="relative max-w-[460px] text-[16px] leading-[1.5] text-[#b3b3b3]">Orders, stock, payments, delivery and content in one place.</p>
      </div>
      <main className="flex min-w-0 flex-1 flex-col items-center justify-center px-6 py-10">
        <div className="flex w-full max-w-[560px] flex-col items-start gap-4">
          {before}
          <div className={`flex w-full flex-col items-start ${gap}`}>
            <img src={logo} alt="HOME & CO." className="my-[9.625px]" />
            <div className="h-6" />
            {children}
          </div>
        </div>
      </main>
    </div>
  )
}

export function AuthHeading({ children }) {
  return <h1 className="text-[28px] font-semibold text-[#111]">{children}</h1>
}

export default AuthLayout
