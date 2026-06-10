function RulesPage() {
  return (
    <section className="mx-auto max-w-3xl space-y-10">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">
          Общие правила шахмат
        </h2>
        <p className="mt-2 text-gray-300">
          Краткое изложение основных правил игры.
        </p>
      </div>

      <article className="space-y-6">
        <section>
          <h3 className="text-lg font-medium text-amber-400">Цель игры</h3>
          <p className="mt-1 text-gray-300">
            Поставить мат королю противника — то есть атаковать короля так, чтобы
            у него не было ни одного допустимого хода.
          </p>
        </section>

        <section>
          <h3 className="text-lg font-medium text-amber-400">Доска и фигуры</h3>
          <p className="mt-1 text-gray-300">
            Играют на доске 8×8. У каждого игрока в начале 16 фигур: король, ферзь,
            2 ладьи, 2 слона, 2 коня и 8 пешек. Белые ходят первыми.
          </p>
        </section>

        <section>
          <h3 className="text-lg font-medium text-amber-400">Пешка</h3>
          <p className="mt-1 text-gray-300">
            Ходит на одну клетку вперёд. Из начальной позиции может сходить на 2
            клетки. Бьёт по диагонали. Дойдя до противоположного края доски,
            превращается в ферзя, ладью, слона или коня.
          </p>
        </section>

        <section>
          <h3 className="text-lg font-medium text-amber-400">Ладья</h3>
          <p className="mt-1 text-gray-300">
            Ходит по горизонтали и вертикали на любое количество свободных клеток.
          </p>
        </section>

        <section>
          <h3 className="text-lg font-medium text-amber-400">Конь</h3>
          <p className="mt-1 text-gray-300">
            Ходит буквой «Г»: на 2 клетки в одном направлении и 1 в
            перпендикулярном. Может перепрыгивать через другие фигуры.
          </p>
        </section>

        <section>
          <h3 className="text-lg font-medium text-amber-400">Слон</h3>
          <p className="mt-1 text-gray-300">
            Ходит по диагонали на любое количество свободных клеток. У каждого
            игрока есть слон на белых и на чёрных полях.
          </p>
        </section>

        <section>
          <h3 className="text-lg font-medium text-amber-400">Ферзь</h3>
          <p className="mt-1 text-gray-300">
            Объединяет ходы ладьи и слона: ходит по горизонтали, вертикали и
            диагонали на любое количество клеток.
          </p>
        </section>

        <section>
          <h3 className="text-lg font-medium text-amber-400">Король</h3>
          <p className="mt-1 text-gray-300">
            Ходит на одну клетку в любом направлении. Короля нельзя ставить под
            удар. Шах — когда король атакован. Мат — когда шах и нет защиты.
          </p>
        </section>

        <section>
          <h3 className="text-lg font-medium text-amber-400">Рокировка</h3>
          <p className="mt-1 text-gray-300">
            Один раз за партию король и ладья могут сделать специальный ход:
            король сдвигается на 2 клетки к ладье, ладья перескакивает через
            короля. Условия: король и ладья не двигались, между ними нет фигур,
            король не под шахом и не проходит через атакованные поля.
          </p>
        </section>

        <section>
          <h3 className="text-lg font-medium text-amber-400">Пат и ничья</h3>
          <p className="mt-1 text-gray-300">
            Пат — когда игрок не в шахах, но не может сделать ни одного хода
            (партия вничью). Ничья также при троекратном повторении позиции,
            правиле 50 ходов и недостатке материала для мата.
          </p>
        </section>
      </article>
    </section>
  );
}

export default RulesPage;
