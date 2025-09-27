import React from "react";

export const SplashDefault = (): JSX.Element => {
  return (
    <div className="bg-[#121212] w-full min-w-[375px] min-h-[812px] flex flex-col justify-between">
      <header className="w-full h-11 flex">
        <div className="flex-1 w-full relative overflow-hidden">
          <img
            className="absolute top-[3296px] left-[calc(50.00%_+_5116px)] w-px h-px"
            alt="Notch"
          />

          <div className="absolute top-3.5 left-[25px] w-[54px] h-[21px] flex justify-center">
            <div className="w-[54px] h-[21px] flex rounded-3xl">
              <div className="mt-px w-[54px] h-5 font-default-bold-body font-[number:var(--default-bold-body-font-weight)] text-[#eaeaea] text-[length:var(--default-bold-body-font-size)] text-center tracking-[var(--default-bold-body-letter-spacing)] leading-[var(--default-bold-body-line-height)] whitespace-nowrap [font-style:var(--default-bold-body-font-style)]">
                9:41
              </div>
            </div>
          </div>

          <img
            className="absolute top-[19px] left-[274px] w-[77px] h-[13px]"
            alt="Right side"
            src="/figmaAssets/right-side.png"
          />
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center">
        <img
          className="w-[78px] h-[78px]"
          alt="Carbon logo slack"
          src="/figmaAssets/carbon-logo-slack.svg"
        />
      </main>

      <footer className="w-full h-[34px] flex">
        <div className="flex-1 w-full flex items-end justify-center">
          <div className="mb-2 w-[134px] h-[5px] ml-px bg-[#eaeaea] rounded-[100px]" />
        </div>
      </footer>
    </div>
  );
};
